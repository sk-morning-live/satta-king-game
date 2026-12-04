import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from "https://gstatic.com";

// आपकी असली Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCFwRH4kapyvAS2OpfQ7LFRO4vTZSOCC8o",
    authDomain: "satta-king-bfe89.firebaseapp.com",
    projectId: "satta-king-bfe89",
    storageBucket: "satta-king-bfe89.firebasestorage.app",
    messagingSenderId: "724647946902",
    appId: "1:724647946902:web:1b583c0d73a2dd46adb0b7",
    measurementId: "G-2S6NTHVP9K"
};

// Firebase शुरू करें
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let confirmationResult = null;

function setupRecaptcha() {
    if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible'
        });
    }
}

// 1. OTP भेजना
window.sendOTP = async function (mode) {
    const phoneInputId = (mode === 'signup') ? 'signup-phone' : 'forgot-phone';
    const rawPhone = document.getElementById(phoneInputId).value.trim();

    if (!/^[6-9]\d{9}$/.test(rawPhone)) {
        alert("कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।");
        return;
    }

    const users = JSON.parse(localStorage.getItem('sk_all_users')) || {};
    if (mode === 'signup' && users[rawPhone]) {
        alert("यह नंबर पहले से रजिस्टर्ड है। कृपया Login करें।");
        return;
    }
    if (mode === 'forgot' && !users[rawPhone]) {
        alert("यह नंबर रजिस्टर्ड नहीं है। कृपया पहले Signup करें।");
        return;
    }

    const fullPhone = "+91" + rawPhone;

    try {
        setupRecaptcha();
        confirmationResult = await signInWithPhoneNumber(auth, fullPhone, window.recaptchaVerifier);
        alert("आपके मोबाइल नंबर " + fullPhone + " पर SMS OTP भेज दिया गया है।");
    } catch (error) {
        console.error(error);
        alert("OTP भेजने में समस्या आई: " + error.message);
    }
};

// 2. नया अकाउंट बनाना
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const phone = document.getElementById('signup-phone').value.trim();
        const otp = document.getElementById('signup-otp').value.trim();
        const password = document.getElementById('signup-password').value;

        if (!confirmationResult) {
            alert("कृपया पहले 'Send OTP' बटन पर क्लिक करें।");
            return;
        }

        try {
            await confirmationResult.confirm(otp);
            let users = JSON.parse(localStorage.getItem('sk_all_users')) || {};
            users[phone] = { name: name, phone: phone, password: password, balance: "0.00" };
            localStorage.setItem('sk_all_users', JSON.stringify(users));

            localStorage.setItem('sk_name', name);
            localStorage.setItem('sk_phone', phone);
            localStorage.setItem('sk_pass', password);
            localStorage.setItem('sk_balance', "0.00");

            alert("अकाउंट सफलतापूर्वक बन गया है!");
            window.location.href = 'dashd.html';
        } catch (error) {
            alert("गलत OTP! कृपया SMS में आया सही 6-अंकों का कोड डालें।");
        }
    });
}

// 3. Login करना
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const phone = document.getElementById('login-phone').value.trim();
        const password = document.getElementById('login-password').value;

        const users = JSON.parse(localStorage.getItem('sk_all_users')) || {};
        if (users[phone] && users[phone].password === password) {
            localStorage.setItem('sk_name', users[phone].name);
            localStorage.setItem('sk_phone', users[phone].phone);
            localStorage.setItem('sk_pass', users[phone].password);
            localStorage.setItem('sk_balance', users[phone].balance);
            window.location.href = 'dashd.html';
        } else {
            alert("गलत मोबाइल नंबर या पासवर्ड।");
        }
    });
}

// 4. पासवर्ड रीसेट करना
const forgotForm = document.getElementById('forgot-password-form');
if (forgotForm) {
    forgotForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const phone = document.getElementById('forgot-phone').value.trim();
        const otp = document.getElementById('forgot-otp').value.trim();
        const newPassword = document.getElementById('forgot-new-password').value;

        if (!confirmationResult) {
            alert("कृपया पहले 'Send OTP' बटन पर क्लिक करें।");
            return;
        }

        try {
            await confirmationResult.confirm(otp);
            let users = JSON.parse(localStorage.getItem('sk_all_users')) || {};
            if (users[phone]) {
                users[phone].password = newPassword;
                localStorage.setItem('sk_all_users', JSON.stringify(users));
                alert("पासवर्ड बदल गया है। अब नए पासवर्ड से लॉगिन करें।");
                switchBox('login-box');
            }
        } catch (error) {
            alert("गलत OTP! कृपया सही कोड डालें।");
        }
    });
}
