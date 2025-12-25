const mongoose = require('mongoose');

const kigSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    match: /^[A-Z]{3}-[A-Z]+(-[0-9]{3})?$/
  },
  villageName: {
    type: String,
    required: true,
    trim: true
  },
  stateCode: {
    type: String,
    required: true,
    uppercase: true,
    enum: ['JHR', 'KDH', 'KTN', 'KUL', 'LBN', 'MLK', 'NSN', 'PHG', 'PJY', 'PLS', 'PNG', 'PRK', 'SBH', 'SGR', 'SWK', 'TRG']
  },
  
  // Geospatial data (GeoJSON format)
  geometry: {
    type: {
      type: String,
      enum: ['Point', 'Polygon'],
      default: 'Point'
    },
    coordinates: {
      type: [],
      required: true
    }
  },
  
  // Center point for easier querying
  centerLatitude: {
    type: Number,
    required: true,
    min: -90,
    max: 90
  },
  centerLongitude: {
    type: Number,
    required: true,
    min: -180,
    max: 180
  },
  
  // Primary dialects spoken in this settlement
  primaryDialects: [{
    type: String,
    enum: ['semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en']
  }],
  
  // Service links
  healthClinicId: {
    type: String
  },
  schoolId: {
    type: String
  },
  mekarVisitSchedule: {
    type: String,
    trim: true
  },
  
  // Population estimate
  estimatedPopulation: {
    type: Number,
    min: 0
  },
  
  // Active status
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
kigSchema.index({ code: 1 }, { unique: true });
kigSchema.index({ stateCode: 1 });
kigSchema.index({ geometry: '2dsphere' });
kigSchema.index({ isActive: 1 });

// Virtual for full location name
kigSchema.virtual('fullName').get(function() {
  return `${this.villageName} (${this.code})`;
});

const KIG = mongoose.model('KIG', kigSchema);

module.exports = KIG;
