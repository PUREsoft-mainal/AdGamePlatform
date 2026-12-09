// features/firebase_cloud.js
import { initializeApp } from "https://gstatic.com";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://gstatic.com";
import { getFirestore, doc, setDoc, getDoc, updateDoc, increment, collection, addDoc, onSnapshot, query, orderBy } from "https://gstatic.com";

// استبدل هذه البيانات ببيانات مشروعك المجاني من موقع https://google.com
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_https://firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_https://appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// 1. تسجيل الدخول بحساب جيميل (Gmail) وإنشاء محفظة سحابية للمستخدم
export async function loginWithGmail() {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const userRef = doc(db, "wallets", user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
        await setDoc(userRef, {
            email: user.email,
            name: user.displayName,
            balance_egp: 0.00,
            master_id: user.uid, // يمكن ربط حسابات فرعية به لاحقاً
            created_at: Date.now()
        });
    }
    return user;
}

// 2. إضافة الأرباح السحابية (25% لمحفظة المستخدم و 75% لخزينة المالك)
export async function syncCloudEarnings(masterUid, adValueEGP) {
    const userShare = adValueEGP * 0.25;
    const ownerShare = adValueEGP * 0.75;

    const userRef = doc(db, "wallets", masterUid);
    const ownerRef = doc(db, "system", "owner_vault");

    await updateDoc(userRef, { balance_egp: increment(userShare) });
    await setDoc(ownerRef, { total_earned_egp: increment(ownerShare) }, { merge: true });
}

// 3. إرسال رسالة أو صورة إيصال في المحادثة السحابية (بجميع الصيغ)
export async function sendCloudMessage(userUid, senderRole, text, imageBase64 = null) {
    const msgCol = collection(db, "chats", userUid, "messages");
    await addDoc(msgCol, {
        sender: senderRole, // 'user' أو 'admin'
        text: text || '',
        image: imageBase64,
        timestamp: Date.now()
    });
}

// 4. الاستماع اللحظي للرسائل والصور الجديدة
export function listenToCloudChat(userUid, callback) {
    const q = query(collection(db, "chats", userUid, "messages"), orderBy("timestamp", "asc"));
    onSnapshot(q, (snapshot) => {
        const messages = snapshot.docs.map(d => d.data());
        callback(messages);
    });
}

