// features/wallet_payout.js

// محاكاة الاتصال بقاعدة البيانات الأساسية core_system.db
// features/wallet_payout.js (الجزء الأول المحدث)
import { syncCloudEarnings } from './firebase_cloud.js';

const DB_KEY = 'core_system_db';

function loadCoreDB() {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);
    const initial = {
        masterWallets: {
            "MASTER_01": { userBalance: 0.00, linkedDevices: ["DEV_1", "DEV_2", "DEV_3"] }
        },
        ownerTotalBalance: 0.00,
        payoutRequests: []
    };
    localStorage.setItem(DB_KEY, JSON.stringify(initial));
    return initial;
}

function saveCoreDB(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

let coreDatabase = loadCoreDB();


export async function addEarningsToWallet(masterWalletId, subUserId, totalAdValueEGP) {
    const userShare = totalAdValueEGP * 0.25;  // 25% للمستخدم
    const ownerShare = totalAdValueEGP * 0.75; // 75% للمالك

    if (coreDatabase.masterWallets[masterWalletId]) {
        coreDatabase.masterWallets[masterWalletId].userBalance += userShare;
        coreDatabase.ownerTotalBalance += ownerShare;
        saveCoreDB(coreDatabase);
    if (window.currentUserUid && window.currentUserUid !== 'MASTER_01') {
        await syncCloudEarnings(window.currentUserUid, totalAdValueEGP);
    }


        // تحديث الواجهة لحظياً
        updateUIWalletDisplay(coreDatabase.masterWallets[masterWalletId].userBalance);
    }
}

export function requestManualPayout(masterWalletId, method, accountNumber, amount) {
    const wallet = coreDatabase.masterWallets[masterWalletId];
    if (!wallet || wallet.userBalance < amount) {
        return { status: "error", message: "الرصيد غير كافٍ لإتمام السحب" };
    }

    // خصم المبلغ وتسجيل طلب سحب يدوي للمالك
    wallet.userBalance -= amount;
    coreDatabase.payoutRequests.push({
        id: Date.now(),
        walletId: masterWalletId,
        method: method, // Vodafone Cash, InstaPay, Orange, Etisalat, WE Pay
        target: accountNumber,
        amount: amount,
        status: "قيد المراجعة اليدوية"
    });
    saveCoreDB(coreDatabase);

    updateUIWalletDisplay(wallet.userBalance);
    return { status: "success", message: "تم إرسال طلب السحب بنجاح وسيتم التحويل يدوياً" };
}

function updateUIWalletDisplay(newBalance) {
    const balanceEl = document.getElementById('user-wallet-balance');
    if (balanceEl) {
        balanceEl.innerText = newBalance.toFixed(2) + " ج.م";
    }
}
