// features/ad_engine.js
import { addEarningsToWallet } from './wallet_payout.js';

export class SmartAdEngine {
    constructor(userId, masterWalletId) {
        this.userId = userId;
        this.masterWalletId = masterWalletId;
        this.autoTimer = null;
        this.mode = 'level'; // 'auto' أو 'level'
        this.intervalSeconds = 60; // الافتراضي دقيقة واحدة
    }

    // ضبط وضع الإعلانات (آلي بمؤقت أو بين المستويات)
    setAdMode(mode, seconds = 60) {
        this.mode = mode;
        // التأكد أن المدة بين 30 ثانية و 300 ثانية (5 دقائق)
        this.intervalSeconds = Math.max(30, Math.min(300, seconds));
        
        if (this.autoTimer) clearInterval(this.autoTimer);

        if (this.mode === 'auto') {
            this.startAutoAdTimer();
        }
    }

    // تشغيل المؤقت الآلي أثناء اللعب (مخصص للإعلانات المحلية والبانر الآمن)
    startAutoAdTimer() {
        this.autoTimer = setInterval(() => {
            this.triggerAd('local_banner_or_video', 0.20); // قيمة افتراضية للإعلان 20 قرش
        }, this.intervalSeconds * 1000);
    }

    // استدعاء الإعلان عند الانتقال من مستوى لآخر (مناسب لإعلانات جوجل والمحلية)
    onLevelComplete(gameName, levelNumber) {
        if (this.mode === 'level') {
            console.log(`جاري عرض إعلان نهاية المستوى ${levelNumber} في لعبة ${gameName}`);
            this.triggerAd('rewarded_interstitial', 0.50); // قيمة افتراضية للإعلان 50 قرش
        }
    }

    // تنفيذ عرض الإعلان وتوزيع الأرباح (25% للمستخدم و 75% للمالك)
    async triggerAd(adType, adValueEGP) {
        // هنا يتم استدعاء كود الإعلان الفعلي (محلي أو AdMob)
        const adWatchedSuccessfully = true; 

        if (adWatchedSuccessfully) {
            await addEarningsToWallet(this.masterWalletId, this.userId, adValueEGP);
        }
    }
}
