import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Salon from './models/Salon.js';
import Service from './models/Service.js';
import Booking from './models/Booking.js';
import Review from './models/Review.js';
import Notification from './models/Notification.js';
import connectDB from './config/db.js';

dotenv.config();

// Connect to DB
await connectDB();

const importData = async () => {
  try {
    await User.deleteMany();
    await Salon.deleteMany();
    await Service.deleteMany();
    await Booking.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Data Destroyed...');

    // Create Admins and Owners safely using a loop so pre('save') hooks trigger
    const userArray = [
      { name: 'Admin User', email: process.env.ADMIN_EMAIL || 'pallevinayreddy18@gmail.com', password: process.env.ADMIN_PASSWORD || 'qwertyuiop@18', role: 'admin' },
      { name: 'Poojitha Owner', email: 'poojithapalle27@gmail.com', password: '12345678', role: 'owner' },
      { name: 'Rahul Owner', email: 'rahul@salonverse.com', password: 'password123', role: 'owner' },
      { name: 'Priya Owner', email: 'priya@salonverse.com', password: 'password123', role: 'owner' },
      { name: 'Student Customer', email: 'clgstudent45@gmail.com', password: '12345678', role: 'customer' },
      { name: 'Sai Teja', email: 'sai@salonverse.com', password: 'password123', role: 'customer' },
      { name: 'Kiran Reddy', email: 'kiran@salonverse.com', password: 'password123', role: 'customer' },
      { name: 'Neha Agarwal', email: 'neha@salonverse.com', password: 'password123', role: 'customer' },
      { name: 'Rohit Patel', email: 'rohit@salonverse.com', password: 'password123', role: 'customer' },
    ];

    const users = [];
    for (const u of userArray) {
      const createdUser = await User.create(u);
      users.push(createdUser);
    }

    const ownerIds = [users[1]._id, users[2]._id, users[3]._id];
    const customerIds = [users[4]._id, users[5]._id, users[6]._id, users[7]._id, users[8]._id];

    console.log('Users Created (with hashed passwords)...');

    // Generate 10 realistic salons
    const salonDataList = [
      {
        name: 'Ganesh Salon',
        owner: ownerIds[0], // poojithapalle27
        description: 'Ganesh Salon offers a premium experience with expert stylists and top-tier beauty products. Specializing in advanced hair coloring, bridal makeup, and rejuvenating spa treatments.',
        address: { street: 'Plot No 14, Main Road', city: 'Hyderabad', state: 'Telangana', zipcode: '500081', country: 'India' },
        images: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1920&auto=format&fit=crop', 'https://images.unsplash.com/photo-1521590838726-1e1d4d0397ee?q=80&w=800&auto=format&fit=crop'],
      },
      {
        name: 'Lakmé Salon',
        owner: ownerIds[1],
        description: 'Lakmé Salon offers a premium experience with expert stylists and top-tier beauty products. Specializing in bridal makeup, advanced hair coloring, and rejuvenating spa treatments.',
        address: { street: 'Plot No 14, Inorbit Mall Road', city: 'Hitech City', state: 'Telangana', zipcode: '500081', country: 'India' },
        images: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1920&auto=format&fit=crop', 'https://images.unsplash.com/photo-1521590838726-1e1d4d0397ee?q=80&w=800&auto=format&fit=crop'],
      },
      {
        name: 'Naturals Salon',
        owner: ownerIds[2],
        description: 'India’s No.1 hair and beauty salon. At Naturals, we prioritize your wellness and beauty with organic products and highly trained professionals.',
        address: { street: 'Road No 36, Opp. Metro Station', city: 'Jubilee Hills', state: 'Telangana', zipcode: '500033', country: 'India' },
        images: ['https://images.unsplash.com/photo-1516975080661-46bce0a14922?q=80&w=1920&auto=format&fit=crop', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?q=80&w=800&auto=format&fit=crop'],
      },
      {
        name: 'Mirrors Luxury Salon',
        owner: ownerIds[0],
        description: 'Experience ultimate luxury at Mirrors. Known for celebrity styling, impeccable hygiene, and award-winning bridal transformations.',
        address: { street: 'Road No 12, Above Star Bucks', city: 'Banjara Hills', state: 'Telangana', zipcode: '500034', country: 'India' },
        images: ['https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=1920&auto=format&fit=crop', 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?q=80&w=800&auto=format&fit=crop'],
      },
      {
        name: 'Style Studio',
        owner: ownerIds[1],
        description: 'A modern, chic salon offering the best urban styles. From fade cuts to balayage, we make sure you step out looking fabulous.',
        address: { street: 'KPHB Colony, Phase 1', city: 'Kukatpally', state: 'Telangana', zipcode: '500072', country: 'India' },
        images: ['https://images.unsplash.com/photo-1493256338651-d82f7acb2b38?q=80&w=1920&auto=format&fit=crop'],
      },
      {
        name: 'Looks Salon',
        owner: ownerIds[2],
        description: 'Premium grooming for men and women. We specialize in advanced skincare, painless waxing, and precision haircuts.',
        address: { street: 'Sarath City Capital Mall', city: 'Kondapur', state: 'Telangana', zipcode: '500084', country: 'India' },
        images: ['https://images.unsplash.com/photo-1599305090598-fe179d501227?q=80&w=1920&auto=format&fit=crop'],
      },
      {
        name: 'Glam Lounge',
        owner: ownerIds[0],
        description: 'Your one-stop destination for all things glam. We offer exclusive manicure, pedicure, and nail art services along with full body spas.',
        address: { street: 'Sardar Patel Road', city: 'Begumpet', state: 'Telangana', zipcode: '500016', country: 'India' },
        images: ['https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=1920&auto=format&fit=crop'],
      },
      {
        name: 'Hair & Care Studio',
        owner: ownerIds[1],
        description: 'Dedicated to hair health and scalp care. We use paraben-free products and offer personalized consultations for hair fall and dandruff.',
        address: { street: 'Dharam Karan Road', city: 'Ameerpet', state: 'Telangana', zipcode: '500016', country: 'India' },
        images: ['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=1920&auto=format&fit=crop'],
      },
      {
        name: 'Aura Beauty Lounge',
        owner: ownerIds[2],
        description: 'Aura is designed to relax your senses. Enjoy our signature aromatherapy massages, deep tissue spas, and glowing facials.',
        address: { street: 'SD Road', city: 'Secunderabad', state: 'Telangana', zipcode: '500003', country: 'India' },
        images: ['https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1920&auto=format&fit=crop'],
      },
      {
        name: 'Urban Glam Studio',
        owner: ownerIds[0],
        description: 'Modern, fast, and reliable. Urban Glam is perfect for working professionals needing a quick touch-up or a relaxing weekend spa.',
        address: { street: 'Ayyappa Society', city: 'Madhapur', state: 'Telangana', zipcode: '500081', country: 'India' },
        images: ['https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?q=80&w=1920&auto=format&fit=crop'],
      }
    ];

    const salonsToInsert = salonDataList.map((salon, idx) => ({
      ...salon,
      phone: `+91 98765432${idx.toString().padStart(2, '0')}`,
      email: `contact@${salon.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      status: 'approved',
      openingHours: {
        monday: { open: '10:00', close: '20:00' },
        tuesday: { open: '10:00', close: '20:00' },
        wednesday: { open: '10:00', close: '20:00' },
        thursday: { open: '10:00', close: '20:00' },
        friday: { open: '10:00', close: '21:00' },
        saturday: { open: '09:00', close: '21:00' },
        sunday: { open: '09:00', close: '21:00' }
      }
    }));

    const salons = await Salon.insertMany(salonsToInsert);
    console.log(`${salons.length} Salons Created...`);

    // Generate Services with Indian Pricing
    const serviceTemplates = [
      { name: 'Men Classic Haircut', category: 'Haircut', price: 250, duration: 30, desc: 'Classic style haircut including wash and styling.' },
      { name: 'Women Advanced Haircut', category: 'Haircut', price: 650, duration: 45, desc: 'Layered, feather, or step cut by senior stylist.' },
      { name: 'Beard Trimming & Styling', category: 'Grooming', price: 150, duration: 20, desc: 'Precision beard shaping and trimming.' },
      { name: 'L\'Oréal Hair Spa', category: 'Hair Styling', price: 999, duration: 60, desc: 'Deep conditioning hair spa for dry and frizzy hair.' },
      { name: 'Keratin Treatment', category: 'Hair Styling', price: 4999, duration: 120, desc: 'Frizz-free smoothing keratin treatment.' },
      { name: 'O3+ Premium Facial', category: 'Facial', price: 1499, duration: 60, desc: 'Skin brightening and detan premium facial.' },
      { name: 'Fruit Cleanup', category: 'Facial', price: 499, duration: 30, desc: 'Quick fruit cleanup for instant glow.' },
      { name: 'Bridal Makeup Package', category: 'Makeup', price: 7999, duration: 180, desc: 'Complete bridal makeup including HD foundation and hair styling.' },
      { name: 'Classic Manicure', category: 'Nails', price: 350, duration: 30, desc: 'Nail shaping, cuticle care, and polish.' },
      { name: 'Aroma Full Body Massage', category: 'Massage', price: 1999, duration: 60, desc: 'Relaxing full body massage using essential oils.' },
    ];

    const servicesData = [];
    salons.forEach(salon => {
      // Pick 5 to 8 random services for each salon
      const shuffled = serviceTemplates.sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, Math.floor(Math.random() * 4) + 5);
      
      selected.forEach(srv => {
        servicesData.push({
          salon: salon._id,
          name: srv.name,
          category: srv.category,
          price: srv.price,
          duration: srv.duration,
          description: srv.desc
        });
      });
    });

    const services = await Service.insertMany(servicesData);
    console.log(`${services.length} Services Created...`);

    // Generate Realistic Reviews
    const reviewTexts = [
      { t: "Excellent haircut and very polite staff. Will definitely visit again.", l: "short" },
      { t: "The salon was very clean but I had to wait 15 minutes even with an appointment.", l: "short" },
      { t: "I booked a haircut and beard styling package. The stylist understood exactly what I wanted. The salon was clean, staff were friendly, and the pricing was reasonable.", l: "medium" },
      { t: "Got a keratin treatment done here. The results are amazing! The staff was very knowledgeable and explained the post-care routine very well.", l: "medium" },
      { t: "I visited this salon before my cousin's wedding and booked a complete grooming package. The experience was excellent from start to finish. The staff explained every service patiently, maintained good hygiene, and completed everything on time. The hairstylist gave useful suggestions based on my face shape. Overall, I had a wonderful experience and would definitely recommend this salon to friends and family.", l: "long" },
      { t: "Average experience. The facial was good but the massage could have been better.", l: "short" },
      { t: "One of the best premium salons in Hyderabad. The ambiance is so relaxing and the O3+ facial gave me an instant glow.", l: "medium" }
    ];

    const reviewerNames = ['Priya Sharma', 'Rahul Reddy', 'Sneha Verma', 'Arjun Kumar', 'Sai Teja', 'Ananya Rao', 'Pooja Gupta', 'Vikram Singh', 'Neha Agarwal', 'Kiran Reddy', 'Rohit Patel', 'Harika', 'Sushmita', 'Akash', 'Meghana', 'Naveen'];

    const reviewData = [];
    for (let i = 0; i < 60; i++) {
      const salon = salons[Math.floor(Math.random() * salons.length)];
      const user = customerIds[Math.floor(Math.random() * customerIds.length)];
      
      // Random past date within last 6 months
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - Math.floor(Math.random() * 180));

      const reviewTemplate = reviewTexts[Math.floor(Math.random() * reviewTexts.length)];
      
      // Generate natural ratings: mostly 4 and 5, occasional 3
      const ratingsPool = [5, 5, 5, 4, 4, 4, 4, 3];
      const rating = ratingsPool[Math.floor(Math.random() * ratingsPool.length)];

      reviewData.push({
        salon: salon._id,
        user: user,
        rating: rating,
        comment: reviewTemplate.t,
        createdAt: pastDate
      });
    }

    let reviewCount = 0;
    for (const data of reviewData) {
      try {
        await Review.create(data);
        reviewCount++;
      } catch (err) {
        // Skip duplicate user-salon reviews
      }
    }
    console.log(`${reviewCount} Reviews Created...`);

    // Calculate Average Ratings
    for (const salon of salons) {
      const salonReviews = await Review.find({ salon: salon._id });
      if (salonReviews.length > 0) {
        const avg = salonReviews.reduce((acc, r) => acc + r.rating, 0) / salonReviews.length;
        // Keep 1 decimal place (e.g., 4.2)
        salon.averageRating = Math.round(avg * 10) / 10;
        salon.totalReviews = salonReviews.length;
        await salon.save();
      }
    }

    // Generate some Bookings
    const bookingData = [];
    for (let i = 0; i < 25; i++) {
      const service = services[Math.floor(Math.random() * services.length)];
      const user = customerIds[Math.floor(Math.random() * customerIds.length)];
      bookingData.push({
        user,
        salon: service.salon,
        service: service._id,
        date: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000),
        timeSlot: ['10:00 AM', '11:00 AM', '01:00 PM', '03:00 PM'][Math.floor(Math.random() * 4)],
        status: ['Pending', 'Confirmed', 'Completed'][Math.floor(Math.random() * 3)],
        totalAmount: service.price
      });
    }
    
    await Booking.insertMany(bookingData);
    console.log('Bookings Created...');

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Salon.deleteMany();
    await Service.deleteMany();
    await Booking.deleteMany();
    await Review.deleteMany();
    await Notification.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
