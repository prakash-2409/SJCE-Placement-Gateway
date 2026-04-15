/**
 * Checkpoint Seed Data
 * Run: node server/seeds/checkpoints.seed.js
 * 
 * Seeds all 8 placement checkpoints with tier configs and sub-items.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Checkpoint = require('../models/Checkpoint.model');

// Default deadline: end of academic year 2027-28
const DEFAULT_DEADLINE = new Date('2028-03-31T23:59:59.000Z');

const checkpoints = [
  // ──────────────────────────────────────────────────
  // 1. CODING PROBLEMS SOLVED
  // ──────────────────────────────────────────────────
  {
    code: 'coding_problems',
    name: 'Coding Problems Solved',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 10, minRequiredItems: 1, description: 'Solve coding problems on any platform (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Solve more challenging problems (5-10 LPA)' },
      tier3: { maxMarks: 30, minRequiredItems: 1, description: 'Advanced problem solving (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'cp_50_easy', label: '50 Easy problems solved on LeetCode/HackerRank', tier: 'tier1', marksOnApproval: 10 },
      // Tier 2
      { code: 'cp_100_easy_medium', label: '100 Easy + Medium problems solved', tier: 'tier2', marksOnApproval: 10 },
      { code: 'cp_50_medium', label: '50 Medium problems solved on LeetCode', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'cp_200_mixed', label: '200+ problems (Easy + Medium + Hard)', tier: 'tier3', marksOnApproval: 10 },
      { code: 'cp_50_hard', label: '50 Hard problems solved', tier: 'tier3', marksOnApproval: 10 },
      { code: 'cp_contest_participation', label: 'Participated in 10+ coding contests', tier: 'tier3', marksOnApproval: 10 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 2. OPEN SOURCE CONTRIBUTION
  // ──────────────────────────────────────────────────
  {
    code: 'open_source',
    name: 'Open Source Contribution',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 20, minRequiredItems: 1, description: 'Basic open source involvement (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Active open source contribution (5-10 LPA)' },
      tier3: { maxMarks: 20, minRequiredItems: 1, description: 'Significant open source work (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'hacktoberfest_pr', label: 'Hacktoberfest: 1 accepted PR', tier: 'tier1', marksOnApproval: 5 },
      { code: 'beginner_issue', label: '1 beginner issue solved on GitHub', tier: 'tier1', marksOnApproval: 5 },
      { code: 'gssoc_registration', label: 'GSSOC registration + 1 PR attempt', tier: 'tier1', marksOnApproval: 5 },
      { code: 'github_discussions', label: 'Joined GitHub issues/discussions (3+)', tier: 'tier1', marksOnApproval: 5 },
      // Tier 2
      { code: 'hacktoberfest_3pr', label: 'Hacktoberfest: 3+ accepted PRs', tier: 'tier2', marksOnApproval: 5 },
      { code: 'gssoc_active', label: 'GSSOC active contributor (3+ merged PRs)', tier: 'tier2', marksOnApproval: 5 },
      { code: 'own_oss_project', label: 'Own open source project with 5+ stars', tier: 'tier2', marksOnApproval: 5 },
      { code: 'issue_triage', label: 'Issue triaging in a major OSS project', tier: 'tier2', marksOnApproval: 5 },
      // Tier 3
      { code: 'gsoc_selected', label: 'GSoC / LFX selected or equivalent', tier: 'tier3', marksOnApproval: 10 },
      { code: 'major_oss_contributor', label: 'Regular contributor to major OSS project', tier: 'tier3', marksOnApproval: 10 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 3. COMPETITION ACHIEVEMENT
  // ──────────────────────────────────────────────────
  {
    code: 'competition',
    name: 'Competition Achievement',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 10, minRequiredItems: 1, description: 'Participated in competitions (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Competition achievements (5-10 LPA)' },
      tier3: { maxMarks: 30, minRequiredItems: 1, description: 'Top competition placements (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'hackathon_participation', label: 'Participated in any hackathon', tier: 'tier1', marksOnApproval: 5 },
      { code: 'coding_contest_entry', label: 'Entered a state/national coding contest', tier: 'tier1', marksOnApproval: 5 },
      // Tier 2
      { code: 'hackathon_top10', label: 'Top 10 finish in a hackathon', tier: 'tier2', marksOnApproval: 10 },
      { code: 'inter_college_winner', label: 'Inter-college competition winner', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'hackathon_winner', label: 'Hackathon winner (top 3) at national level', tier: 'tier3', marksOnApproval: 20 },
      { code: 'smart_india_finalist', label: 'Smart India Hackathon finalist', tier: 'tier3', marksOnApproval: 10 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 4. CERTIFICATE REQUIREMENT
  // ──────────────────────────────────────────────────
  {
    code: 'certificates',
    name: 'Certificate Requirement',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 20, minRequiredItems: 1, description: 'Basic certifications (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Professional certifications (5-10 LPA)' },
      tier3: { maxMarks: 30, minRequiredItems: 1, description: 'Advanced/industry certifications (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'coursera_cert', label: 'Coursera/Udemy course completion certificate', tier: 'tier1', marksOnApproval: 10 },
      { code: 'nptel_cert', label: 'NPTEL certification (any score)', tier: 'tier1', marksOnApproval: 10 },
      // Tier 2
      { code: 'nptel_elite', label: 'NPTEL Elite or Elite+Gold certificate', tier: 'tier2', marksOnApproval: 10 },
      { code: 'cloud_foundation', label: 'Cloud foundation certification (AWS/GCP/Azure)', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'cloud_associate', label: 'Cloud Associate certification (AWS SA/GCP ACE)', tier: 'tier3', marksOnApproval: 15 },
      { code: 'industry_cert', label: 'Industry certification (Oracle/Cisco/etc.)', tier: 'tier3', marksOnApproval: 15 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 5. CP RATING
  // ──────────────────────────────────────────────────
  {
    code: 'cp_rating',
    name: 'Competitive Programming Rating',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 10, minRequiredItems: 1, description: 'Basic CP rating (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Intermediate CP rating (5-10 LPA)' },
      tier3: { maxMarks: 30, minRequiredItems: 1, description: 'Advanced CP rating (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'cf_800_newbie', label: 'Codeforces 800+ (Newbie) or equivalent', tier: 'tier1', marksOnApproval: 10 },
      // Tier 2
      { code: 'cf_1200_pupil', label: 'Codeforces 1200+ (Pupil) or CodeChef 3★', tier: 'tier2', marksOnApproval: 10 },
      { code: 'lc_contest_1500', label: 'LeetCode Contest Rating 1500+', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'cf_1600_expert', label: 'Codeforces 1600+ (Expert) or CodeChef 4★+', tier: 'tier3', marksOnApproval: 15 },
      { code: 'lc_contest_2000', label: 'LeetCode Contest Rating 2000+', tier: 'tier3', marksOnApproval: 15 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 6. PROJECT / PRODUCT DEVELOPMENT
  // ──────────────────────────────────────────────────
  {
    code: 'project',
    name: 'Project / Product Development',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 10, minRequiredItems: 1, description: 'Basic projects (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Full-stack projects (5-10 LPA)' },
      tier3: { maxMarks: 40, minRequiredItems: 1, description: 'Production-grade projects (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'personal_project_basic', label: 'Personal project deployed (basic CRUD app)', tier: 'tier1', marksOnApproval: 5 },
      { code: 'group_project', label: 'Group project with documentation on GitHub', tier: 'tier1', marksOnApproval: 5 },
      // Tier 2
      { code: 'fullstack_project', label: 'Full-stack project with frontend + backend + DB', tier: 'tier2', marksOnApproval: 10 },
      { code: 'api_project', label: 'REST/GraphQL API project with auth', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'production_app', label: 'Production app with real users (proof of deployment)', tier: 'tier3', marksOnApproval: 20 },
      { code: 'ml_project', label: 'ML/AI project with model training + deployment', tier: 'tier3', marksOnApproval: 20 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 7. APTITUDE CHECKPOINT
  // ──────────────────────────────────────────────────
  {
    code: 'aptitude',
    name: 'Aptitude Checkpoint',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 10, minRequiredItems: 1, description: 'Basic aptitude preparation (Up to 5 LPA)' },
      tier2: { maxMarks: 20, minRequiredItems: 1, description: 'Intermediate aptitude score (5-10 LPA)' },
      tier3: { maxMarks: 40, minRequiredItems: 1, description: 'Advanced aptitude mastery (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'apt_mock_basic', label: 'Completed 3+ basic aptitude mock tests', tier: 'tier1', marksOnApproval: 5 },
      { code: 'apt_platform_reg', label: 'Registered on IndiaBix/PrepInsta with activity', tier: 'tier1', marksOnApproval: 5 },
      // Tier 2
      { code: 'apt_mock_intermediate', label: 'Scored 70%+ on 3 intermediate mock tests', tier: 'tier2', marksOnApproval: 10 },
      { code: 'apt_amcat_score', label: 'AMCAT/eLitmus qualifying score', tier: 'tier2', marksOnApproval: 10 },
      // Tier 3
      { code: 'apt_mock_advanced', label: 'Scored 85%+ on advanced aptitude tests', tier: 'tier3', marksOnApproval: 20 },
      { code: 'apt_company_test', label: 'Cleared aptitude round of a product company', tier: 'tier3', marksOnApproval: 20 },
    ],
  },

  // ──────────────────────────────────────────────────
  // 8. WEEKLY SKILLRANK
  // ──────────────────────────────────────────────────
  {
    code: 'weekly_skillrank',
    name: 'Weekly SkillRank',
    deadline: DEFAULT_DEADLINE,
    tiers: {
      tier1: { maxMarks: 5, minRequiredItems: 1, description: 'Basic weekly skill tracking (Up to 5 LPA)' },
      tier2: { maxMarks: 10, minRequiredItems: 1, description: 'Consistent weekly performance (5-10 LPA)' },
      tier3: { maxMarks: 15, minRequiredItems: 1, description: 'Top weekly performance (Above 10 LPA)' },
    },
    subItems: [
      // Tier 1
      { code: 'sr_4weeks', label: '4 consecutive weeks of skill submissions', tier: 'tier1', marksOnApproval: 5 },
      // Tier 2
      { code: 'sr_8weeks', label: '8+ weeks of consistent skill submissions', tier: 'tier2', marksOnApproval: 5 },
      { code: 'sr_top50', label: 'Top 50% in weekly skill rank (4+ times)', tier: 'tier2', marksOnApproval: 5 },
      // Tier 3
      { code: 'sr_12weeks', label: '12+ weeks of consistent high performance', tier: 'tier3', marksOnApproval: 5 },
      { code: 'sr_top10', label: 'Top 10% in weekly skill rank (4+ times)', tier: 'tier3', marksOnApproval: 5 },
      { code: 'sr_all_semester', label: 'Complete semester-long skill tracking', tier: 'tier3', marksOnApproval: 5 },
    ],
  },
];

async function seedCheckpoints() {
  try {
    await connectDB();
    console.log('🌱 Seeding checkpoints...');

    // Clear existing checkpoints
    await Checkpoint.deleteMany({});
    console.log('   Cleared existing checkpoints.');

    // Insert seed data
    const result = await Checkpoint.insertMany(checkpoints);
    console.log(`   ✅ ${result.length} checkpoints seeded successfully.`);

    for (const cp of result) {
      console.log(`      → ${cp.name} (${cp.code}) — ${cp.subItems.length} sub-items`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
}

seedCheckpoints();
