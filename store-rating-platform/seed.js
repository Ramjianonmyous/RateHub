require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/database');

async function seed() {
  try {
    console.log('Seeding database...');
    const pw = 'Admin@1234';
    const hash = await bcrypt.hash(pw, 10);

    await db.query('DELETE FROM ratings');
    await db.query('DELETE FROM stores');
    await db.query('DELETE FROM users');
    await db.query('ALTER SEQUENCE users_id_seq RESTART WITH 1');
    await db.query('ALTER SEQUENCE stores_id_seq RESTART WITH 1');
    await db.query('ALTER SEQUENCE ratings_id_seq RESTART WITH 1');

    // Admin
    await db.query(
      'INSERT INTO users (name,email,password,address,role) VALUES($1,$2,$3,$4,$5)',
      ['System Administrator Account', 'admin@platform.com', hash, '123 Admin Street, Tech City, TC 10001', 'admin']
    );

    // Normal users (names >= 20 chars)
    const normals = [
      ['John Michael Anderson Smith', 'john@example.com', '456 Oak Avenue, Springfield, IL 62704'],
      ['Sarah Elizabeth Johnson Williams', 'sarah@example.com', '789 Maple Drive, Portland, OR 97201'],
      ['Robert James Wilson Taylor Brown', 'robert@example.com', '321 Pine Road, Austin, TX 78701'],
      ['Amanda Lynn Harris Martin White', 'amanda@example.com', '555 Cedar Lane, Denver, CO 80201'],
    ];
    for (const [n, e, a] of normals) {
      await db.query('INSERT INTO users (name,email,password,address,role) VALUES($1,$2,$3,$4,$5)', [n, e, hash, a, 'normal']);
    }

    // Store owners (names >= 20 chars)
    const owners = [
      ['Emily Charlotte Davis Martinez', 'emily@store1.com', '654 Commerce Blvd, New York, NY 10001'],
      ['David Alexander Thompson Garcia', 'david@store2.com', '987 Market Street, San Francisco, CA 94102'],
      ['Jessica Marie Robinson Clark', 'jessica@store3.com', '147 Business Park, Chicago, IL 60601'],
    ];
    for (const [n, e, a] of owners) {
      await db.query('INSERT INTO users (name,email,password,address,role) VALUES($1,$2,$3,$4,$5)', [n, e, hash, a, 'store_owner']);
    }

    // Stores
    const stores = [
      ['The Green Grocer Organic Market', 'info@greengrocer.com', '123 Farm Road, Brooklyn, NY 11201', 5],
      ['Tech Haven Electronics Store', 'sales@techhaven.com', '456 Silicon Valley Blvd, San Jose, CA 95101', 6],
      ['Urban Threads Fashion Boutique', 'hello@urbanthreads.com', '789 Fashion District, Los Angeles, CA 90001', 7],
      ['Cozy Corner Bookshop', 'books@cozycorner.com', '321 Library Lane, Boston, MA 02101', 5],
      ['Fresh Catch Seafood Market', 'order@freshcatch.com', '654 Harbor View, Seattle, WA 98101', 6],
      ['Mountain Peak Sports Gear', 'gear@mountainpeak.com', '88 Summit Trail, Boulder, CO 80301', 7],
      ['Golden Bean Coffee Roasters', 'roast@goldenbean.com', '42 Espresso Avenue, Portland, OR 97204', 5],
      ['Pixel Perfect Camera Shop', 'lens@pixelperfect.com', '15 Focus Street, San Diego, CA 92101', 6],
    ];
    for (const [n, e, a, o] of stores) {
      await db.query('INSERT INTO stores (name,email,address,owner_id) VALUES($1,$2,$3,$4)', [n, e, a, o]);
    }

    // Ratings — realistic distribution
    const ratings = [
      [2,1,5],[3,1,4],[4,1,5],[5,1,3],
      [2,2,4],[3,2,5],[5,2,4],
      [2,3,3],[4,3,4],[5,3,5],
      [3,4,5],[4,4,4],[5,4,5],
      [2,5,4],[3,5,5],[4,5,3],
      [2,6,5],[5,6,4],
      [3,7,5],[4,7,4],[5,7,5],
      [2,8,3],[3,8,4],[5,8,4],
    ];
    for (const [u, s, r] of ratings) {
      await db.query('INSERT INTO ratings (user_id,store_id,rating) VALUES($1,$2,$3)', [u, s, r]);
    }

    console.log('\nSeeding complete!');
    console.log('=====================================');
    console.log('All passwords: Admin@1234\n');
    console.log('Admin:  admin@platform.com');
    console.log('User:   john@example.com');
    console.log('Owner:  emily@store1.com');
    console.log('=====================================\n');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
