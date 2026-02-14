import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, where } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCvX5dm9fbKvO-IsMY93HkQUyPLtIlZcP4",
  authDomain: "limbo-e8bd1.firebaseapp.com",
  projectId: "limbo-e8bd1",
  storageBucket: "limbo-e8bd1.firebasestorage.app",
  messagingSenderId: "209675909688",
  appId: "1:209675909688:web:00694f3741e993ccc2c4cd",
  measurementId: "G-D7Z6B3QG8R"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function initializeDatabase() {
  console.log('🚀 Initializing Firestore database...\n');

  try {
    const today = new Date().toISOString().split('T')[0];

    // Check if today's prompt already exists
    const promptsRef = collection(db, 'prompts');
    const q = query(
      promptsRef,
      where('isDaily', '==', true),
      where('dailyDate', '==', today)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      console.log('✅ Daily prompt for today already exists!');
      console.log('\n📋 Prompt:', querySnapshot.docs[0].data().text);
    } else {
      // Add today's daily prompt
      const docRef = await addDoc(collection(db, 'prompts'), {
        text: 'What is a small moment from today that made you smile?',
        category: 'reflections_growth',
        isDaily: true,
        dailyDate: today,
        geminiGenerated: false,
        createdAt: new Date(),
      });

      console.log('✅ Daily prompt created successfully!');
      console.log('📋 Prompt ID:', docRef.id);
    }

    console.log('\n✨ Database is ready!');
    console.log('🌐 Open http://localhost:5173 to use the app\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

initializeDatabase();
