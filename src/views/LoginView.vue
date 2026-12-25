<script setup>
import { ref } from 'vue'
import {
UserRound,
LockKeyhole,
Eye,
EyeOff,
LogIn,
ShieldCheck
} from 'lucide-vue-next'

import darbLogo from '../assets/darb-logo2.png'
import { supervisorLogin } from '../services/authService'

const phoneNumber = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isSubmitting = ref(false)

const emit = defineEmits(['login'])

async function handleLogin() {
errorMessage.value = ''

if (!phoneNumber.value.trim() || !password.value) {
errorMessage.value = 'يرجى إدخال رقم الهاتف وكلمة المرور'
return
}

isSubmitting.value = true

try {
const response = await supervisorLogin({
    
phone_number: phoneNumber.value.trim(),
password: password.value
})
console.log('Login response:', response)

emit('login', {
phone_number: phoneNumber.value.trim(),
response
})
} catch (error) {
errorMessage.value =
error.message || 'تعذر تسجيل الدخول، يرجى المحاولة مجدداً'
} finally {
isSubmitting.value = false
}
}

</script>



<template>
<main class="login-page" dir="rtl">

<!-- القسم الخاص بالهوية والشعار -->
<section class="brand-section" dir="rtl">
<div class="brand-content">

<div class="logo-container">
<img
:src="darbLogo"
alt="شعار DARB"
class="brand-logo"
/>
</div>

<h1>نظام إدارة النقل الحضري</h1>

<span class="brand-line"></span>

<p class="brand-description">
نحو نقل جامعي أفضل
</p>

<div class="brand-footer">
<ShieldCheck />
<span>منصة إدارة النقل الجامعي</span>
</div>

</div>

<div class="decoration decoration-one"></div>
<div class="decoration decoration-two"></div>
<div class="decoration decoration-three"></div>
<svg class="brand-wave" viewBox="0 0 120 800" preserveAspectRatio="none" aria-hidden="true">
<path
d="M120 0
C30 100 30 220 85 320
C140 420 140 520 45 620
C15 680 35 750 120 800
L120 0 Z"
fill="#ffffff"
/>
</svg>
</section>

<!-- قسم تسجيل الدخول -->
<section class="login-section">

<form
class="login-card"
@submit.prevent="handleLogin"
novalidate
>

<div class="card-header">
<div class="login-symbol">
<LockKeyhole />
</div>

<h2>تسجيل الدخول</h2>

<p class="welcome-text">
مرحباً بك في منصة DARB
</p>
</div>

<div class="form-content">

<label class="field-label">
رقم الهاتف
</label>

<div class="input-field">
<UserRound class="field-icon" />

<input

v-model="phoneNumber"
type="tel"
placeholder="أدخل رقم هاتف"
autocomplete="tel"
aria-label="رقم الهاتف"

@input="errorMessage = ''"
/>
</div>

<label class="field-label password-label">
كلمة المرور
</label>

<div class="input-field">
<LockKeyhole class="field-icon" />

<input
v-model="password"
:type="showPassword ? 'text' : 'password'"
placeholder="أدخل كلمة المرور"
autocomplete="current-password"
aria-label="كلمة المرور"
@input="errorMessage = ''"
/>

<button
class="toggle-password"
type="button"
@click="showPassword = !showPassword"
:aria-label="showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
>
<EyeOff v-if="showPassword" />
<Eye v-else />
</button>
</div>

<Transition name="error">
<div
v-if="errorMessage"
class="error-message"
role="alert"
>
{{ errorMessage }}
</div>
</Transition>

<button
class="login-button"
type="submit"
:disabled="isSubmitting"
>
<span>تسجيل الدخول</span>
<LogIn />
</button>

</div>

<div class="card-footer">
<span>© DARB - نظام إدارة النقل الجامعي</span>
</div>

</form>

</section>

</main>
</template>

<style scoped>
* {
box-sizing: border-box;
}

.login-page {
min-height: 100vh;
width: 100%;
display: grid;
grid-template-columns: 1fr 1fr;
direction: ltr;
background: #f4f7fc;
font-family: Tahoma, Arial, sans-serif;
overflow: hidden;
}

/* =========================
قسم الشعار
========================= */

.brand-section {
min-height: 100vh;
position: relative;
overflow: hidden;
display: flex;
justify-content: center;
align-items: center;
padding: 45px 35px;
color: #fff;
background: linear-gradient(
145deg,
#07356f 0%,
#0755a7 48%,
#078fe0 100%
);
}
.brand-section::after {
content: '';
position: absolute;
top: -20%;
right: -120px;
width: 240px;
height: 140%;
background: #f4f7fc;
border-radius: 50%;
z-index: 1;
pointer-events: none;
}


.brand-content {
position: relative;
z-index: 2;
width: 100%;
max-width: 480px;
display: flex;
flex-direction: column;
align-items: center;
text-align: center;
}

.logo-container {
width: 100%;
display: flex;
justify-content: center;
align-items: center;
margin-bottom: 28px;
}

.brand-logo {
display: block;
width: min(340px, 82%);
height: 300px;
object-fit: contain;
filter: drop-shadow(0 12px 20px rgba(0, 20, 55, 0.16));
}

.brand-section h1 {
font-size: 27px;
line-height: 1.7;
font-weight: 800;
margin: 0;
color: #fff;
}

.brand-line {
display: block;
width: 95px;
height: 5px;
border-radius: 20px;
background: #25b9ff;
margin: 20px 0;
}

.brand-description {
color: #e5f4ff;
font-size: 17px;
margin: 0;
}

.brand-footer {
display: flex;
align-items: center;
justify-content: center;
gap: 9px;
margin-top: 65px;
padding: 13px 22px;
border: 1px solid rgba(255, 255, 255, 0.2);
border-radius: 30px;
color: #e5f4ff;
background: rgba(255, 255, 255, 0.08);
font-size: 13px;
}

.brand-footer svg {
width: 18px;
height: 18px;
}

/* زخارف الخلفية */

.decoration {
position: absolute;
border-radius: 50%;
border: 1px solid rgba(255, 255, 255, 0.12);
pointer-events: none;
}

.decoration-one {
width: 430px;
height: 430px;
top: -230px;
right: -150px;
}

.decoration-two {
width: 330px;
height: 330px;
bottom: -190px;
left: -120px;
}

.decoration-three {
width: 180px;
height: 180px;
top: 12%;
left: -110px;
}

/* =========================
قسم بطاقة الدخول
========================= */

.login-section {
min-height: 100vh;
display: flex;
justify-content: center;
align-items: center;
padding: 45px;
direction: rtl;
background:
radial-gradient(
circle at 85% 10%,
rgba(25, 133, 220, 0.07),
transparent 35%
),
#f4f7fc;
}

.login-card {
width: 100%;
max-width: 470px;
padding: 45px 42px 25px;
background: #fff;
border: 1px solid #e7edf5;
border-radius: 25px;
box-shadow: 0 18px 55px rgba(19, 53, 95, 0.10);
animation: cardAppear 0.65s ease both;
}

@keyframes cardAppear {
from {
opacity: 0;
transform: translateY(18px);
}

to {
opacity: 1;
transform: translateY(0);
}
}

/* رأس البطاقة */

.card-header {
text-align: center;
margin-bottom: 36px;
}

.login-symbol {
width: 62px;
height: 62px;
margin: 0 auto 18px;
border-radius: 19px;
display: flex;
justify-content: center;
align-items: center;
color: #0876d1;
background: #eaf4ff;
}

.login-symbol svg {
width: 28px;
height: 28px;
}

.login-card h2 {
color: #102f59;
font-size: 30px;
font-weight: 800;
margin: 0 0 12px;
}

.welcome-text {
color: #7b8ba1;
font-size: 15px;
margin: 0;
}

/* حقول الإدخال */

.form-content {
width: 100%;
}

.field-label {
display: block;
color: #314866;
font-size: 14px;
font-weight: 700;
margin: 0 0 10px;
}

.password-label {
margin-top: 23px;
}

.input-field {
width: 100%;
height: 59px;
display: flex;
align-items: center;
gap: 13px;
padding: 0 16px;
border: 1.5px solid #dce4ee;
border-radius: 12px;
background: #fff;
transition: border-color 0.25s, box-shadow 0.25s;
}

.input-field:focus-within {
border-color: #0879d1;
box-shadow: 0 0 0 4px rgba(8, 121, 209, 0.09);
}

.field-icon {
width: 21px;
height: 21px;
color: #627994;
flex-shrink: 0;
}

.input-field input {
flex: 1;
min-width: 0;
height: 100%;
border: none;
outline: none;
background: transparent;
color: #17365e;
font-size: 15px;
font-family: inherit;
}

.input-field input::placeholder {
color: #9aa8b9;
}

.toggle-password {
width: 34px;
height: 34px;
display: flex;
justify-content: center;
align-items: center;
border: none;
border-radius: 8px;
color: #687f99;
background: transparent;
cursor: pointer;
transition: 0.2s;
}

.toggle-password:hover {
color: #0879d1;
background: #edf6ff;
}

.toggle-password svg {
width: 20px;
height: 20px;
}

/* رسائل الخطأ */

.error-message {
padding: 12px 14px;
margin-top: 18px;
color: #b83232;
background: #fff1ef;
border: 1px solid #ffd5cf;
border-radius: 10px;
font-size: 13px;
line-height: 1.7;
}

.error-enter-active,
.error-leave-active {
transition: all 0.2s ease;
}

.error-enter-from,
.error-leave-to {
opacity: 0;
transform: translateY(-5px);
}

/* زر الدخول */

.login-button {
width: 100%;
min-height: 58px;
margin-top: 28px;
padding: 12px 20px;
display: flex;
justify-content: center;
align-items: center;
gap: 13px;
border: none;
border-radius: 12px;
color: #fff;
background: linear-gradient(100deg, #075fd0, #0787e4);
font-family: inherit;
font-size: 17px;
font-weight: 700;
cursor: pointer;
box-shadow: 0 7px 17px rgba(8, 104, 205, 0.17);
transition: transform 0.25s, box-shadow 0.25s, filter 0.25s;
}

.login-button:hover:not(:disabled) {
transform: translateY(-2px);
box-shadow: 0 11px 23px rgba(8, 104, 205, 0.25);
filter: brightness(1.04);
}

.login-button:active:not(:disabled) {
transform: translateY(0);
}

.login-button:disabled {
opacity: 0.7;
cursor: wait;
}

.login-button svg {
width: 21px;
height: 21px;
}

/* أسفل البطاقة */

.card-footer {
border-top: 1px solid #edf0f5;
margin-top: 30px;
padding-top: 20px;
text-align: center;
color: #9aa7b7;
font-size: 11px;
}

/* =========================
الأجهزة اللوحية
========================= */

@media (max-width: 1000px) {
.login-section {
padding: 28px;
}

.login-card {
padding: 38px 30px 23px;
}

.brand-logo {
width: 85%;
height: 250px;
}

.brand-section h1 {
font-size: 23px;
}
}

/* =========================
الهواتف
========================= */

@media (max-width: 700px) {
.login-page {
grid-template-columns: 1fr;
overflow: visible;
}

.brand-section {
min-height: auto;
padding: 28px 20px 25px;
}

.brand-logo {
width: 145px;
height: 125px;
margin-bottom: 12px;
}

.logo-container {
margin-bottom: 10px;
}

.brand-section h1 {
font-size: 20px;
}

.brand-line {
margin: 12px 0;
}

.brand-description {
font-size: 14px;
}

.brand-footer {
margin-top: 18px;
padding: 9px 16px;
}

.login-section {
min-height: auto;
padding: 28px 18px 35px;
}

.login-card {
max-width: 460px;
padding: 32px 23px 22px;
border-radius: 19px;
}

.login-card h2 {
font-size: 26px;
}

.card-header {
margin-bottom: 28px;
}
}

/* الهواتف الصغيرة */

@media (max-width: 380px) {
.login-card {
padding: 28px 17px 20px;
}

.input-field {
height: 55px;
gap: 9px;
padding: 0 11px;
}

.login-card h2 {
font-size: 24px;
}
}
.brand-wave {
position: absolute;
top: 0;
right: 0;
width: 120px;
height: 100%;
z-index: 1;
pointer-events: none;
}
</style>
