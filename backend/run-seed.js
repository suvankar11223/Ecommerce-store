// Simple script to run seed data
console.log('🌱 Starting seed process...');
import('./seedData.js')
  .then(() => {
    console.log('✅ Seed completed successfully!');
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
  });
