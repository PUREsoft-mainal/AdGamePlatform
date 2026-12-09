// features/support_chat.js

const CHAT_DB_KEY = 'platform_support_chats';

export class SupportChatSystem {
    constructor() {
        if (!localStorage.getItem(CHAT_DB_KEY)) {
            localStorage.setItem(CHAT_DB_KEY, JSON.stringify({}));
        }
    }

    // إرسال رسالة نصية أو صورة (بأي صيغة)
    async sendMessage(userId, senderRole, text, imageFile = null) {
        const chats = JSON.parse(localStorage.getItem(CHAT_DB_KEY));
        if (!chats[userId]) chats[userId] = [];

        let imageDataUrl = null;
        if (imageFile) {
            // قبول جميع صيغ الصور وتحويلها لنص قابل للعرض والحفظ
            imageDataUrl = await this.convertImageToBase64(imageFile);
        }

        chats[userId].push({
            id: Date.now(),
            sender: senderRole, // 'user' أو 'admin'
            text: text || '',
            image: imageDataUrl,
            timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        });

        localStorage.setItem(CHAT_DB_KEY, JSON.stringify(chats));
        return chats[userId];
    }

    // قراءة محادثة مستخدم معين
    getMessages(userId) {
        const chats = JSON.parse(localStorage.getItem(CHAT_DB_KEY));
        return chats[userId] || [];
    }

    // جلب كل المحادثات للأدمن
    getAllChatsForAdmin() {
        return JSON.parse(localStorage.getItem(CHAT_DB_KEY));
    }

    // تحويل أي صيغة صورة (image/*) إلى Base64
    convertImageToBase64(file) {
        return new Promise((resolve, reject) => {
            if (!file.type.startsWith('image/')) {
                reject("الملف المختار ليس صورة");
                return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
            reader.readAsDataURL(file);
        });
    }
}

