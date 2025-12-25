require('dotenv').config();
const mongoose = require('mongoose');
const { KIG } = require('../models');

const sampleKIGs = [
  {
    code: 'PHG-BETAU-001',
    villageName: 'Kampung Betau',
    stateCode: 'PHG',
    geometry: {
      type: 'Point',
      coordinates: [101.3648, 3.8126]
    },
    centerLatitude: 3.8126,
    centerLongitude: 101.3648,
    primaryDialects: ['semai', 'temiar'],
    estimatedPopulation: 450,
    mekarVisitSchedule: 'Jan, Apr, Jul, Oct'
  },
  {
    code: 'PRK-SUNGKAI-002',
    villageName: 'Kampung Sungkai',
    stateCode: 'PRK',
    geometry: {
      type: 'Point',
      coordinates: [101.2588, 3.9549]
    },
    centerLatitude: 3.9549,
    centerLongitude: 101.2588,
    primaryDialects: ['temiar', 'semai'],
    estimatedPopulation: 320,
    mekarVisitSchedule: 'Feb, May, Aug, Nov'
  },
  {
    code: 'KTN-GUAMUSANG-003',
    villageName: 'Kampung Gua Musang',
    stateCode: 'KTN',
    geometry: {
      type: 'Point',
      coordinates: [101.9658, 4.8837]
    },
    centerLatitude: 4.8837,
    centerLongitude: 101.9658,
    primaryDialects: ['temiar', 'batek'],
    estimatedPopulation: 280,
    mekarVisitSchedule: 'Mar, Jun, Sep, Dec'
  },
  {
    code: 'SGR-CAREY-004',
    villageName: 'Carey Island Settlement',
    stateCode: 'SGR',
    geometry: {
      type: 'Point',
      coordinates: [101.3534, 2.8449]
    },
    centerLatitude: 2.8449,
    centerLongitude: 101.3534,
    primaryDialects: ['ms', 'en'],
    estimatedPopulation: 520,
    mekarVisitSchedule: 'Jan, Mar, May, Jul, Sep, Nov'
  },
  {
    code: 'JHR-ENDAU-005',
    villageName: 'Kampung Endau',
    stateCode: 'JHR',
    geometry: {
      type: 'Point',
      coordinates: [103.6278, 2.6469]
    },
    centerLatitude: 2.6469,
    centerLongitude: 103.6278,
    primaryDialects: ['jakun', 'temuan'],
    estimatedPopulation: 380,
    mekarVisitSchedule: 'Feb, Apr, Jun, Aug, Oct, Dec'
  }
];

const seedKIG = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    await KIG.deleteMany({});
    console.log('🗑️  Cleared existing KIG data');
    
    await KIG.insertMany(sampleKIGs);
    console.log(`✅ Seeded ${sampleKIGs.length} KIG codes`);
    
    const kigs = await KIG.find();
    console.log('\n📍 KIG Codes:');
    kigs.forEach(kig => {
      console.log(`   - ${kig.code}: ${kig.villageName} (${kig.stateCode})`);
    });
    
    await mongoose.connection.close();
    console.log('\n✅ Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedKIG();