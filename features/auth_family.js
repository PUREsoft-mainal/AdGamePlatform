// features/auth_family.js

export class FamilyAuthSystem {
    constructor() {
        this.storageKey = 'core_system_users';
        this.initStorage();
    }

    initStorage() {
        if (!localStorage.getItem(this.storageKey)) {
            const initialUsers = {
                "MASTER_01": {
                    role: "master",
                    name: "الحساب الرئيسي",
                    subAccounts: ["USER_1", "USER_2", "USER_3"],
                    maxSubAccounts: 4
                }
            };
            localStorage.setItem(this.storageKey, JSON.stringify(initialUsers));
        }
    }

    // ربط جهاز أو حساب فرعي جديد بالحساب الرئيسي
    linkSubAccount(masterId, newSubAccountId) {
        const users = JSON.parse(localStorage.getItem(this.storageKey));
        const master = users[masterId];

        if (!master) return { status: "error", message: "الحساب الرئيسي غير موجود" };
        if (master.subAccounts.length >= master.maxSubAccounts) {
            return { status: "error", message: "تم الوصول للحد الأقصى للأجهزة المرتبطة (4 أجهزة)" };
        }
        if (master.subAccounts.includes(newSubAccountId)) {
            return { status: "error", message: "هذا الجهاز مرتبط بالفعل" };
        }

        master.subAccounts.push(newSubAccountId);
        localStorage.setItem(this.storageKey, JSON.stringify(users));
        return { status: "success", message: `تم ربط الجهاز ${newSubAccountId} بالمحفظة الرئيسية بنجاح` };
    }

    // جلب قائمة الأجهزة المرتبطة للعرض في الواجهة
    getLinkedDevices(masterId) {
        const users = JSON.parse(localStorage.getItem(this.storageKey));
        return users[masterId] ? users[masterId].subAccounts : [];
    }
}

