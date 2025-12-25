// Application constants
const CONSTANTS = {
  // Roles
  ROLES: {
    REGISTRATION_OFFICER: 'registration_officer',
    JPN_OFFICER: 'jpn_officer',
    JPN_ADMIN: 'jpn_admin'
  },
  
  // Case statuses
  CASE_STATUS: {
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    PENDING_JPN: 'pending_jpn',
    PENDING_INFO: 'pending_info',
    APPROVED: 'approved',
    REJECTED: 'rejected'
  },
  
  // Evidence types
  EVIDENCE_TYPES: {
    MOTHER_MYKAD: 'mother_mykad',
    FATHER_MYKAD: 'father_mykad',
    BABY_PHOTO: 'baby_photo',
    CONSENT_AUDIO: 'consent_audio',
    WITNESS_AUDIO: 'witness_audio'
  },
  
  // Supported languages
  LANGUAGES: [
    'en', 'ms', 'semai', 'temiar', 'jakun', 
    'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq'
  ],
  
  // Malaysian states
  STATES: {
    JHR: 'Johor',
    KDH: 'Kedah',
    KTN: 'Kelantan',
    KUL: 'Kuala Lumpur',
    LBN: 'Labuan',
    MLK: 'Melaka',
    NSN: 'Negeri Sembilan',
    PHG: 'Pahang',
    PJY: 'Putrajaya',
    PLS: 'Perlis',
    PNG: 'Penang',
    PRK: 'Perak',
    SBH: 'Sabah',
    SGR: 'Selangor',
    SWK: 'Sarawak',
    TRG: 'Terengganu'
  },
  
  // File upload limits
  FILE_LIMITS: {
    IMAGE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
    AUDIO_MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
    ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a']
  },
  
  // Security settings
  SECURITY: {
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes in milliseconds
    BCRYPT_ROUNDS: 12,
    JWT_COOKIE_NAME: 'auth_token',
    RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: 100
  },
  
  // Audit log actions
  AUDIT_ACTIONS: {
    USER_CREATED: 'user_created',
    USER_UPDATED: 'user_updated',
    USER_DELETED: 'user_deleted',
    USER_LOGIN: 'user_login',
    USER_LOGOUT: 'user_logout',
    USER_LOGIN_FAILED: 'user_login_failed',
    CASE_CREATED: 'case_created',
    CASE_UPDATED: 'case_updated',
    CASE_SUBMITTED: 'case_submitted',
    CASE_APPROVED: 'case_approved',
    CASE_REJECTED: 'case_rejected',
    CASE_INFO_REQUESTED: 'case_info_requested',
    EVIDENCE_UPLOADED: 'evidence_uploaded',
    EVIDENCE_DELETED: 'evidence_deleted'
  }
};

module.exports = CONSTANTS;
