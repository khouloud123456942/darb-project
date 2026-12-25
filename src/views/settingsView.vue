<script setup>
import { ref, watch, computed } from 'vue'
import {
UserRound,
Bell,
Moon,
Sun,
Globe,
Pencil,
X,
Save,
Camera,
ShieldCheck,
Mail,
Lock,
Check,
Settings,
RotateCcw
} from 'lucide-vue-next'

const STORAGE_KEY = 'darb-settings'
const props = defineProps({
darkMode: {
type: Boolean,
default: false
},
language: {
type: String,
default: 'العربية'
}
})

const emit = defineEmits([
'update:darkMode',
'update:language'
])

function loadSettings() {
try {
return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
} catch {
return {}
}
}

const saved = loadSettings()

const profile = ref({
name: saved.name || 'المسؤول',
email: saved.email || 'admin@darb.dz',
photo: saved.photo || ''
})

const notifications = ref({
trips: saved.trips ?? true,
buses: saved.buses ?? true,
system: saved.system ?? true
})


const language = computed({
get: () => props.language,
set: (value) => emit('update:language', value)
})


const showProfileModal = ref(false)

const profileForm = ref({
name: profile.value.name,
email: profile.value.email
})

function saveSettings() {
localStorage.setItem(STORAGE_KEY, JSON.stringify({
name: profile.value.name,
email: profile.value.email,
photo: profile.value.photo,
trips: notifications.value.trips,
buses: notifications.value.buses,
system: notifications.value.system,
darkMode: props.darkMode,
language: language.value
}))
}

watch(
[profile, notifications, () => props.darkMode, language],
saveSettings,
{ deep: true }
)

function openProfileEditor() {
profileForm.value = {
name: profile.value.name,
email: profile.value.email
}

showProfileModal.value = true
}

function saveProfile() {
if (!profileForm.value.name.trim() ||
!profileForm.value.email.trim()) {
alert('يرجى إدخال الاسم والبريد الإلكتروني')
return
}

profile.value.name = profileForm.value.name.trim()
profile.value.email = profileForm.value.email.trim()

showProfileModal.value = false
}

function changePhoto(event) {
const file = event.target.files?.[0]

if (!file) return

if (!file.type.startsWith('image/')) {
alert('يرجى اختيار صورة صحيحة')
return
}

if (file.size > 2 * 1024 * 1024) {
alert('حجم الصورة يجب ألا يتجاوز 2 ميغابايت')
return
}

const reader = new FileReader()

reader.onload = () => {
profile.value.photo = reader.result
}

reader.readAsDataURL(file)
event.target.value = ''
}

function removePhoto() {
profile.value.photo = ''
}

function resetSettings() {
if (!confirm('هل تريد إعادة إعدادات الصفحة إلى الوضع الافتراضي؟')) {
return
}

notifications.value = {
trips: true,
buses: true,
system: true
}

emit('update:darkMode', false)

language.value = 'العربية'

saveSettings()
}
</script>

<template>
<section
class="settings-page"
:class="{ 'dark-theme': darkMode }"
dir="rtl"
>



<!-- مساحة الصفحة -->
<div class="settings-layout">

<!-- بطاقة المسؤول -->
<aside class="profile-card">

<div class="profile-card-header">
<div>
<span class="section-label">الملف الشخصي</span>
<h3>حساب المسؤول</h3>
</div>

<span class="account-status">
<span></span>
نشط
</span>
</div>

<div class="avatar-wrapper">

<div class="profile-avatar">
<img
v-if="profile.photo"
:src="profile.photo"
alt="الصورة الشخصية للمسؤول"
/>

<UserRound v-else />
</div>

<label class="camera-button" title="تغيير الصورة">
<Camera />
<input
type="file"
accept="image/*"
@change="changePhoto"
/>
</label>

</div>

<h2 class="profile-name">{{ profile.name }}</h2>

<div class="profile-email">
<Mail />
<span>{{ profile.email }}</span>
</div>

<div class="profile-buttons">
<button
class="edit-profile-button"
@click="openProfileEditor"
>
<Pencil />
تعديل الملف الشخصي
</button>

<button
v-if="profile.photo"
class="remove-photo-button"
@click="removePhoto"
>
إزالة الصورة
</button>
</div>

<div class="profile-separator"></div>

<div class="security-box">
<div class="security-icon">
<ShieldCheck />
</div>

<div class="security-text">
<strong>حساب المسؤول</strong>
<span>إدارة معلومات الحساب الشخصي</span>
</div>

<Check class="security-check" />
</div>

</aside>

<!-- إعدادات النظام -->
<main class="settings-options">

<!-- إعدادات الحساب -->
<article class="setting-card">

<div class="setting-icon account-icon">
<UserRound />
</div>

<div class="setting-description">
<h3>حساب المستخدم</h3>
<p>تحديث الاسم والبريد الإلكتروني والمعلومات الشخصية</p>
</div>

<button
class="action-button"
@click="openProfileEditor"
>
تعديل
<Pencil />
</button>

</article>

<!-- الإشعارات -->
<article class="setting-card notification-card">

<div class="setting-icon notification-icon">
<Bell />
</div>

<div class="setting-description">
<h3>الإشعارات</h3>
<p>التحكم في التنبيهات التي يستقبلها المسؤول</p>
</div>

<div class="notification-controls">

<label class="notification-toggle">
<span>الرحلات</span>
<input
v-model="notifications.trips"
type="checkbox"
/>
<span class="toggle-track"></span>
</label>

<label class="notification-toggle">
<span>الحافلات</span>
<input
v-model="notifications.buses"
type="checkbox"
/>
<span class="toggle-track"></span>
</label>

<label class="notification-toggle">
<span>النظام</span>
<input
v-model="notifications.system"
type="checkbox"
/>
<span class="toggle-track"></span>
</label>

</div>

</article>

<!-- المظهر -->
<article class="setting-card">

<div class="setting-icon appearance-icon">
<Moon />
</div>

<div class="setting-description">
<h3>مظهر النظام</h3>
<p>اختيار المظهر الفاتح أو الداكن</p>
</div>

<div class="theme-controls">

<button
:class="{ active: !darkMode }"
@click="emit('update:darkMode', false)"
title="الوضع الفاتح"
>
<Sun />
<span>فاتح</span>
</button>

<button
:class="{ active: darkMode }"
@click="emit('update:darkMode', true)"
title="الوضع الداكن"
>
<Moon />
<span>داكن</span>
</button>

</div>

</article>

<!-- اللغة -->
<article class="setting-card">

<div class="setting-icon language-icon">
<Globe />
</div>

<div class="setting-description">
<h3>لغة النظام</h3>
<p>اختيار لغة واجهة المستخدم</p>
</div>

<select
v-model="language"
class="language-select"
aria-label="لغة النظام"
>
<option value="العربية">العربية</option>
<option value="English">English</option>
</select>

</article>

<!-- معلومات أسفل الصفحة -->
<div class="settings-footer">
<div class="footer-brand">
<ShieldCheck />
<span>DARB - نظام إدارة النقل الجامعي</span>
</div>

<span>إعدادات المسؤول</span>
</div>

</main>

</div>

<!-- نافذة تعديل الملف الشخصي -->
<div
v-if="showProfileModal"
class="modal-overlay"
@click.self="showProfileModal = false"
>

<div class="profile-modal">

<div class="modal-header">
<div>
<h3>تعديل الملف الشخصي</h3>
<p>قم بتحديث معلومات حساب المسؤول</p>
</div>

<button
class="close-modal"
@click="showProfileModal = false"
>
<X />
</button>
</div>

<div class="modal-fields">

<label>
الاسم الكامل
<input
v-model="profileForm.name"
type="text"
placeholder="أدخل اسم المسؤول"
/>
</label>

<label>
البريد الإلكتروني
<input
v-model="profileForm.email"
type="email"
placeholder="admin@darb.dz"
/>
</label>

</div>

<div class="modal-actions">

<button
class="cancel-button"
@click="showProfileModal = false"
>
إلغاء
</button>

<button
class="save-button"
@click="saveProfile"
>
<Save />
حفظ التغييرات
</button>

</div>

</div>

</div>

</section>
</template>

<style scoped>
.settings-page {
width: 100%;
min-height: calc(100vh - 125px);
color: #193453;
display: flex;
flex-direction: column;
gap: 20px;
}

/* رأس الصفحة */
.settings-header {
display: flex;
align-items: center;
justify-content: space-between;
gap: 15px;
flex-wrap: wrap;
}

.header-title {
display: flex;
align-items: center;
gap: 13px;
}

.header-icon {
width: 49px;
height: 49px;
display: grid;
place-items: center;
border-radius: 13px;
background: #e8f2ff;
color: #0878cf;
}

.header-icon svg {
width: 25px;
height: 25px;
}

.header-title h2 {
margin: 0 0 5px;
font-size: 21px;
font-weight: 800;
}

.header-title p {
margin: 0;
color: #8997a8;
font-size: 12px;
}

.reset-button {
min-height: 40px;
display: flex;
align-items: center;
gap: 8px;
padding: 0 13px;
border: 1px solid #e2e8f0;
border-radius: 9px;
background: white;
color: #6d7f94;
font-family: inherit;
font-size: 11px;
cursor: pointer;
}

.reset-button:hover {
background: #f5f8fc;
}

.reset-button svg {
width: 16px;
height: 16px;
}

/* تقسيم المساحة */
.settings-layout {
min-height: 520px;
display: grid;
grid-template-columns: minmax(290px, 0.85fr) minmax(0, 1.65fr);
gap: 20px;
align-items: stretch;
}

/* بطاقة الملف الشخصي */
.profile-card {
display: flex;
flex-direction: column;
align-items: center;
padding: 25px;
border: 1px solid #e7edf4;
border-radius: 19px;
background: #fff;
box-shadow: 0 5px 17px rgba(31, 56, 85, 0.055);
height: 100%;
box-sizing: border-box;
}

.profile-card-header {
width: 100%;
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
}

.section-label {
color: #8494a8;
font-size: 11px;
}

.profile-card-header h3 {
margin: 5px 0 0;
color: #263d59;
font-size: 16px;
}

.account-status {
display: flex;
align-items: center;
gap: 6px;
color: #159b53;
font-size: 11px;
}

.account-status span {
width: 8px;
height: 8px;
border-radius: 50%;
background: #159b53;
}

.avatar-wrapper {
position: relative;
margin-top: 34px;
}

.profile-avatar {
width: 145px;
height: 145px;
display: grid;
place-items: center;
overflow: hidden;
border-radius: 50%;
background: #eaf3fb;
color: #2992bd;
}

.profile-avatar > svg {
width: 75px;
height: 75px;
stroke-width: 1.5;
}

.profile-avatar img {
width: 100%;
height: 100%;
object-fit: cover;
}

.camera-button {
position: absolute;
right: 4px;
bottom: 5px;
width: 39px;
height: 39px;
display: grid;
place-items: center;
border: 3px solid white;
border-radius: 50%;
background: #0878cf;
color: white;
cursor: pointer;
}

.camera-button svg {
width: 19px;
height: 19px;
}

.camera-button input {
display: none;
}

.profile-name {
margin: 19px 0 8px;
color: #193453;
font-size: 21px;
}

.profile-email {
display: flex;
align-items: center;
gap: 8px;
color: #8796a8;
font-size: 12px;
direction: ltr;
}

.profile-email svg {
width: 16px;
height: 16px;
}

.profile-buttons {
width: 100%;
margin-top: 27px;
}

.edit-profile-button {
width: 100%;
min-height: 46px;
display: flex;
align-items: center;
justify-content: center;
gap: 9px;
border: 1px solid #dce6f0;
border-radius: 10px;
background: white;
color: #526981;
font-family: inherit;
font-size: 12px;
font-weight: 700;
cursor: pointer;
}

.edit-profile-button:hover {
background: #f3f8ff;
border-color: #a9ccec;
}

.edit-profile-button svg {
width: 17px;
height: 17px;
}

.remove-photo-button {
display: block;
margin: 10px auto 0;
border: none;
background: transparent;
color: #d64b4b;
font-family: inherit;
font-size: 11px;
cursor: pointer;
}

.profile-separator {
width: 100%;
height: 1px;
margin: 27px 0 20px;
background: #edf0f5;
}

.security-box {
width: 100%;
display: flex;
align-items: center;
gap: 12px;
padding: 14px;
border-radius: 12px;
background: #f5f9fc;
}

.security-icon {
width: 42px;
height: 42px;
display: grid;
place-items: center;
border-radius: 11px;
background: #e5f6eb;
color: #159b53;
}

.security-icon svg {
width: 23px;
height: 23px;
}

.security-text {
display: flex;
flex-direction: column;
gap: 5px;
}

.security-text strong {
color: #344b65;
font-size: 12px;
}

.security-text span {
color: #8b98a8;
font-size: 10px;
}

.security-check {
width: 19px;
height: 19px;
margin-right: auto;
color: #159b53;
}

/* بطاقات الخيارات */
.settings-options {
min-width: 0;
display: flex;
flex-direction: column;
gap: 15px;
height: 100%;

}

.setting-card {
min-height: 105px;
display: flex;
align-items: center;
gap: 17px;
padding: 18px 21px;
border: 1px solid #e7edf4;
border-radius: 16px;
background: white;
box-shadow: 0 4px 13px rgba(31, 56, 85, 0.045);
}

.setting-icon {
width: 57px;
height: 57px;
display: grid;
place-items: center;
flex-shrink: 0;
border-radius: 14px;
}

.setting-icon svg {
width: 27px;
height: 27px;
}

.account-icon {
background: #e8f3fb;
color: #2992bd;
}

.notification-icon {
background: #fff2df;
color: #dc8c25;
}

.appearance-icon {
background: #f0edff;
color: #7864ca;
}

.language-icon {
background: #e8f7ee;
color: #29985a;
}

.setting-description {
flex: 1;
min-width: 130px;
}

.setting-description h3 {
margin: 0 0 7px;
color: #293e58;
font-size: 15px;
font-weight: 800;
}

.setting-description p {
margin: 0;
color: #8997a8;
font-size: 11px;
line-height: 1.7;
}

.action-button {
min-height: 39px;
display: flex;
align-items: center;
gap: 7px;
padding: 0 13px;
border: 1px solid #dfe7f0;
border-radius: 9px;
background: white;
color: #526981;
font-family: inherit;
font-size: 11px;
cursor: pointer;
}

.action-button:hover {
background: #f2f7fc;
}

.action-button svg {
width: 15px;
height: 15px;
}

/* الإشعارات */
.notification-controls {
display: flex;
align-items: center;
gap: 15px;
flex-wrap: wrap;
}

.notification-toggle {
display: flex;
align-items: center;
gap: 7px;
color: #60748b;
font-size: 11px;
cursor: pointer;
}

.notification-toggle input {
display: none;
}

.toggle-track {
position: relative;
width: 35px;
height: 19px;
border-radius: 20px;
background: #d9e1ea;
transition: 0.2s;
}

.toggle-track::after {
content: '';
position: absolute;
top: 3px;
right: 3px;
width: 13px;
height: 13px;
border-radius: 50%;
background: white;
transition: 0.2s;
}

.notification-toggle input:checked + .toggle-track {
background: #0878cf;
}

.notification-toggle input:checked + .toggle-track::after {
transform: translateX(-16px);
}

/* المظهر */
.theme-controls {
display: flex;
gap: 7px;
padding: 5px;
border-radius: 10px;
background: #f0f3f7;
}

.theme-controls button {
min-width: 68px;
min-height: 37px;
display: flex;
align-items: center;
justify-content: center;
gap: 5px;
padding: 0 9px;
border: none;
border-radius: 7px;
background: transparent;
color: #7e8da0;
font-family: inherit;
font-size: 10px;
cursor: pointer;
}

.theme-controls button svg {
width: 15px;
height: 15px;
}

.theme-controls button.active {
background: #0878cf;
color: white;
}

/* اللغة */
.language-select {
min-width: 125px;
min-height: 42px;
padding: 0 12px;
border: 1px solid #dfe7f0;
border-radius: 9px;
background: white;
color: #526981;
font-family: inherit;
font-size: 12px;
cursor: pointer;
}

/* التذييل */
.settings-footer {
display: flex;
justify-content: space-between;
align-items: center;
gap: 10px;
margin-top: auto;
padding: 12px 4px 2px;
color: #8997a8;
font-size: 10px;
}

.footer-brand {
display: flex;
align-items: center;
gap: 7px;
}

.footer-brand svg {
width: 16px;
height: 16px;
color: #0878cf;
}

/* نافذة تعديل الحساب */
.modal-overlay {
position: fixed;
inset: 0;
z-index: 1000;
display: grid;
place-items: center;
padding: 15px;
background: rgba(16, 35, 58, 0.5);
}

.profile-modal {
width: min(100%, 440px);
padding: 24px;
border-radius: 17px;
background: white;
box-shadow: 0 15px 45px rgba(0, 0, 0, 0.16);
}

.modal-header {
display: flex;
align-items: flex-start;
justify-content: space-between;
margin-bottom: 23px;
}

.modal-header h3 {
margin: 0 0 6px;
color: #263b55;
font-size: 17px;
}

.modal-header p {
margin: 0;
color: #8997a8;
font-size: 11px;
}

.close-modal {
width: 34px;
height: 34px;
display: grid;
place-items: center;
border: none;
border-radius: 9px;
background: #f0f3f7;
color: #66798f;
cursor: pointer;
}

.close-modal svg {
width: 18px;
height: 18px;
}

.modal-fields {
display: flex;
flex-direction: column;
gap: 17px;
}

.modal-fields label {
display: flex;
flex-direction: column;
gap: 8px;
color: #52677f;
font-size: 12px;
font-weight: 700;
}

.modal-fields input {
width: 100%;
box-sizing: border-box;
min-height: 44px;
padding: 0 12px;
border: 1px solid #dce5ef;
border-radius: 9px;
outline: none;
color: #344b65;
font-family: inherit;
font-size: 12px;
}

.modal-fields input:focus {
border-color: #0878cf;
}

.modal-actions {
display: flex;
justify-content: flex-end;
gap: 9px;
margin-top: 24px;
}

.cancel-button,
.save-button {
min-height: 41px;
padding: 0 15px;
border-radius: 9px;
font-family: inherit;
font-size: 11px;
font-weight: 700;
cursor: pointer;
}

.cancel-button {
border: 1px solid #dce5ef;
background: white;
color: #66798f;
}

.save-button {
display: flex;
align-items: center;
gap: 7px;
border: none;
background: #0878cf;
color: white;
}

.save-button svg {
width: 16px;
height: 16px;
}

/* الوضع الداكن */
.dark-theme {
color: #edf4fc;
}

.dark-theme .profile-card,
.dark-theme .setting-card {
background: #1e2c40;
border-color: #34445a;
}

.dark-theme .profile-card-header h3,
.dark-theme .profile-name,
.dark-theme .setting-description h3 {
color: #edf4fc;
}

.dark-theme .setting-description p,
.dark-theme .profile-email {
color: #a6b4c5;
}

.dark-theme .security-box,
.dark-theme .theme-controls {
background: #26384e;
}

.dark-theme .security-text strong {
color: #edf4fc;
}

.dark-theme .edit-profile-button,
.dark-theme .action-button,
.dark-theme .language-select {
background: #26384e;
border-color: #41536a;
color: #e5edf6;
}

/* الشاشات الأصغر */
@media (max-width: 1050px) {
.settings-layout {
grid-template-columns: minmax(250px, 0.8fr) minmax(0, 1.4fr);
gap: 13px;
}

.setting-card {
gap: 11px;
padding: 15px;
}

.notification-controls {
gap: 8px;
}
}

@media (max-width: 800px) {
.settings-layout {
grid-template-columns: 1fr;
min-height: auto;
}

.profile-card {
padding: 23px;
}

.settings-options {
gap: 12px;
}
}

@media (max-width: 550px) {
.settings-header {
align-items: flex-start;
flex-direction: column;
}

.setting-card {
flex-wrap: wrap;
}

.setting-description {
min-width: calc(100% - 75px);
}

.notification-controls {
width: 100%;
justify-content: space-between;
padding-right: 68px;
}

.settings-footer {
align-items: flex-start;
flex-direction: column;
}
}
</style>

