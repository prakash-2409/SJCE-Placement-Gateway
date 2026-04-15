const { parse } = require('csv-parse/sync');

/**
 * Parse a CSV buffer/string and validate student records.
 * Expected columns: Name, Roll No, Department
 * 
 * @param {Buffer|string} csvData - Raw CSV data
 * @param {string[]} existingRollNos - Array of roll numbers already in DB (uppercase)
 * @returns {{ valid: Array, invalid: Array, duplicates: Array }}
 */
function parseStudentCSV(csvData, existingRollNos = []) {
  const existingSet = new Set(existingRollNos.map((r) => r.toUpperCase()));
  const seenInFile = new Set();

  let records;
  try {
    records = parse(csvData, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true, // Handle BOM characters
    });
  } catch (error) {
    throw new Error(`CSV parsing error: ${error.message}`);
  }

  const valid = [];
  const invalid = [];
  const duplicates = [];

  for (let i = 0; i < records.length; i++) {
    const row = records[i];
    const rowNumber = i + 2; // +2 because row 1 is header, data starts at row 2

    // Normalize column names (case-insensitive)
    const name = row['Name'] || row['name'] || row['NAME'] || '';
    const rollNo = (row['Roll No'] || row['roll_no'] || row['RollNo'] || row['ROLL NO'] || row['rollno'] || '').toUpperCase().trim();
    const department = row['Department'] || row['department'] || row['DEPARTMENT'] || row['Dept'] || row['dept'] || '';

    // Validate required fields
    const errors = [];
    if (!name.trim()) errors.push('Name is empty');
    if (!rollNo) errors.push('Roll No is empty');
    if (!department.trim()) errors.push('Department is empty');

    if (errors.length > 0) {
      invalid.push({ row: rowNumber, data: { name, rollNo, department }, errors });
      continue;
    }

    // Check for duplicates in DB
    if (existingSet.has(rollNo)) {
      duplicates.push({ row: rowNumber, data: { name, rollNo, department }, reason: 'Already exists in database' });
      continue;
    }

    // Check for duplicates within the same CSV file
    if (seenInFile.has(rollNo)) {
      duplicates.push({ row: rowNumber, data: { name, rollNo, department }, reason: 'Duplicate in CSV file' });
      continue;
    }

    seenInFile.add(rollNo);
    valid.push({
      name: name.trim(),
      rollNo,
      department: department.trim(),
    });
  }

  return { valid, invalid, duplicates };
}

module.exports = { parseStudentCSV };
