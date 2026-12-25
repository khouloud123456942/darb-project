<script setup>
import { routes, stops, serviceHours } from './data/transportData.js'
import Sidebar from './components/Sidebar.vue'
import BusMonitoringView from './views/BusMonitoringView.vue'
import BusesView from './views/BusesView.vue'
import LoginView from './views/LoginView.vue'
import DriversView from './views/DriversView.vue'
import TripsView from './views/TripsView.vue'
import RoutesView from './views/RoutesView.vue'
import ReportsView from './views/ReportsView.vue'
import SettingsView from './views/settingsView.vue'

import {
Bell,
UserCircle,
BusFront,
Route,
Building2,
Clock3,
MapPin,
CalendarDays
} from 'lucide-vue-next'

import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
const currentPage = ref('الرئيسية')
function getSavedDarkMode() {
try {
const settings = JSON.parse(
localStorage.getItem('darb-settings') || '{}'
)

return settings.darkMode ?? false
} catch {
return false
}
}

const darkMode = ref(getSavedDarkMode())

function getSavedLanguage() {
try {
const settings = JSON.parse(
localStorage.getItem('darb-settings') || '{}'
)
return settings.language || 'العربية'
} catch (error) {
return 'العربية'
}
}

const language = ref(getSavedLanguage())
watch(darkMode, (newValue) => {
try {
const settings = JSON.parse(
localStorage.getItem('darb-settings') || '{}'
)

localStorage.setItem(
'darb-settings',
JSON.stringify({
...settings,
darkMode: newValue
})
)
} catch (error) {
console.error('تعذر حفظ إعداد المظهر:', error)
}
})
watch(language, (newValue) => {
try {
const settings = JSON.parse(
localStorage.getItem('darb-settings') || '{}'
)

localStorage.setItem(
'darb-settings',
JSON.stringify({
...settings,
language: newValue
})
)
} catch (error) {
console.error('تعذر حفظ اللغة:', error)
}
})
const isLoggedIn = ref(false)
const currentAdmin = ref({
name: '',
photo: ''
})

function handleLogin(credentials) {
currentAdmin.value = {
name: credentials.phone_number,
photo: ''
}

isLoggedIn.value = true
currentPage.value = 'الرئيسية'
}
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const statistics = [
{
title: 'الخطوط المعتمدة',
value: '13',
description: 'خط نقل جامعي',
icon: Route,
color: 'blue'
},
{
title: 'الحافلات المخصصة',
value: '51',
description: 'حسب توزيع الحافلات على الخطوط',
icon: BusFront,
color: 'cyan'
},
{
title: 'نقاط انطلاق حافلات الإقامات',
value: '4',
description: 'نقاط انطلاق الإقامات',
icon: Building2,
color: 'orange'
},
{
title: 'ساعات الخدمة',
value: '07:15 - 18:15',
description: 'التوقيت العام للخدمة',
icon: Clock3,
color: 'purple'
}
]

const mapElement = ref(null)
const selectedRouteCode = ref('DBD-01')

let map = null
let routeLayers = []

async function drawSelectedRoute() {
if (!map) return

// حذف علامات وخط المسار السابق
routeLayers.forEach(layer => map.removeLayer(layer))
routeLayers = []

const selectedRoute = routes.find(
route => route.code === selectedRouteCode.value
)

if (!selectedRoute) return

const routePoints = []

selectedRoute.stops.forEach((stopName, index) => {
const stop = stops.find(
item => item.name.trim() === stopName.trim()
)

if (
!stop ||
stop.coordinatesStatus === 'invalid_verify' ||
stop.latitude === null ||
stop.longitude === null
) return


const point = [stop.latitude, stop.longitude]
routePoints.push(point)

const marker = L.marker(point)
.addTo(map)
.bindPopup(`
<strong>${index + 1}. ${stop.name}</strong><br>

`)

routeLayers.push(marker)
})
// إضافة الوجهات بعد جميع المحطات وبالترتيب المحدد
selectedRoute.destinations.forEach((destinationName, index) => {
// منع تكرار الوجهة إذا كانت موجودة ضمن المحطات
if (selectedRoute.stops.includes(destinationName)) return

const destination = stops.find(
stop => stop.name.trim() === destinationName.trim()
)

if (
!destination ||
destination.coordinatesStatus === 'invalid_verify' ||
destination.latitude === null ||
destination.longitude === null
) return

const point = [destination.latitude, destination.longitude]
routePoints.push(point)

const marker = L.marker(point)
.addTo(map)
.bindPopup(`<strong>الوجهة النهائية: ${destination.name}</strong>`)

routeLayers.push(marker)
})

// خط متقطع توضيحي بين النقاط المتوفرة
if (routePoints.length >= 2) {
  // نقطة توجيه على طريق الساورة، وليست محطة ركاب
if (selectedRoute.code === 'DBD-01') {
routePoints.splice(
2,
0,
[31.6373671, -2.1973595],
[31.6332254, -2.2018767]
)
}

const coordinates = routePoints
.map(([lat, lon]) => `${lon},${lat}`)
.join(';')

try {
const response = await fetch(
`https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
)

if (!response.ok) {
throw new Error('تعذر الاتصال بخدمة المسارات')
}

const data = await response.json()

if (data.code !== 'Ok' || !data.routes.length) {
throw new Error('لم يتم العثور على طريق مناسب')
}

const roadCoordinates = data.routes[0].geometry.coordinates.map(
([lon, lat]) => [lat, lon]
)

const line = L.polyline(roadCoordinates, {
color: selectedRoute.code === 'DBD-01' ? '#168bd2' : '#e58b2a',
weight: 5,
opacity: 0.9
}).addTo(map)

routeLayers.push(line)
map.fitBounds(line.getBounds(), { padding: [30, 30] })

} catch (error) {
console.error('خطأ في رسم الطريق:', error)
}
}
}


onMounted(() => {
if (!mapElement.value) return

map = L.map(mapElement.value).setView([31.6167, -2.2167], 12)

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '&copy; OpenStreetMap contributors'
}).addTo(map)

drawSelectedRoute()
})

onBeforeUnmount(() => {
if (map) {
map.remove()
map = null
}
})
</script>

<template>
  <LoginView v-if="!isLoggedIn" @login="handleLogin" />

<div
v-else 
class="app-layout"
:class="{ 'dark-mode': darkMode }"
dir="rtl"
>

<Sidebar @navigate="currentPage = $event" />


<main class="dashboard" :dir="language === 'English' ? 'ltr' : 'rtl'">
  <header class="topbar">
<div class="page-heading">
<h1>{{ currentPage === 'الرئيسية' ? 'لوحة التحكم' : currentPage }}</h1>
<p>DARB - نظام إدارة النقل الجامعي</p>
</div>

<div class="admin-actions">
<button class="notification-button" aria-label="الإشعارات">
<Bell />
</button>

<div class="admin-profile">
<img
v-if="currentAdmin.photo"
:src="currentAdmin.photo"
alt="صورة المسؤول"
class="profile-photo"
/>

<UserCircle v-else class="profile-icon" />

<span>{{ currentAdmin.name || 'المسؤول' }}</span>
</div>
</div>
</header>
<BusMonitoringView
v-if="currentPage === 'مراقبة الحافلات'"
/>

<BusesView
v-else-if="currentPage === 'إدارة الحافلات'"
/>

<DriversView
v-else-if="currentPage === 'إدارة السائقين'"
/>

<TripsView
v-else-if="currentPage === 'الرحلات والمواعيد'"
/>

<RoutesView
v-else-if="currentPage === 'الخطوط والمحطات'"
/>

<ReportsView
v-else-if="currentPage === 'التقارير'"
/>

<SettingsView
v-else-if="currentPage === 'الإعدادات'"
:dark-mode="darkMode"
:language="language"
@update:dark-mode="darkMode = $event"
@update:language="language = $event"
/>


<div v-if="currentPage === 'الرئيسية'">



<section class="statistics">
<article
v-for="item in statistics"
:key="item.title"
class="stat-card"
>
<div class="stat-icon" :class="item.color">
<component :is="item.icon" />
</div>

<div class="stat-info">
<h3>{{ item.title }}</h3>
<strong>{{ item.value }}</strong>
<p>{{ item.description }}</p>
</div>
</article>
</section>

<section class="content-grid">

<article class="panel map-panel">
<div class="panel-heading">
<div>
<h2>مواقع الحافلات</h2>
<p>خريطة متابعة النقل الجامعي</p>
</div>
<MapPin class="heading-icon" />
</div>


<div ref="mapElement" class="map-placeholder map-container"></div>

</article>

<article class="panel routes-panel">
<div class="panel-heading">
<div>
<h2>الخطوط المعتمدة</h2>
<p>قائمة الخطوط وتوزيع الحافلات</p>
</div>
<CalendarDays class="heading-icon" />
</div>

<div class="table-wrapper">
<table>
<thead>
<tr>
<th>رمز الخط</th>
<th>اسم الخط</th>
<th>رقم الخط</th>
<th>الحافلات المخصصة</th>
<th>الوجهة</th>
</tr>
</thead>

<tbody>
<tr v-for="route in routes" :key="route.code">
<td>{{ route.code }}</td>
<td>{{ route.name }}</td>
<td>{{ route.routeNumber }}</td>
<td>{{ route.busesAssigned }}</td>
<td>{{ route.destinations.join(' ← ') }}</td>
</tr>
</tbody>
</table>
</div>


<div class="service-note">
<Clock3 />
<span>التوقيت العام للخدمة: 07:15 - 18:15</span>
</div>
</article>

</section>

<footer class="dashboard-footer">
نظام DARB لإدارة النقل الجامعي - جامعة طاهري محمد، بشار
</footer>
</div>
</main>
</div>
</template>

<style>
* {
box-sizing: border-box;
}

body {
margin: 0;
font-family: Arial, sans-serif;
background: #f2f5fa;
}

button {
font: inherit;
}

.app-layout {
min-height: 100vh;
display: flex;
background: #f2f5fa;
}

.dashboard {
flex: 1;
min-width: 0;
padding: 25px;
}

.topbar {
background: #fff;
border-radius: 18px;
padding: 22px 28px;
display: flex;
justify-content: space-between;
align-items: center;
gap: 20px;
box-shadow: 0 4px 18px rgba(24, 55, 90, 0.06);
margin-bottom: 25px;
}

.page-heading h1 {
color: #102f55;
font-size: 27px;
margin: 0 0 8px;
}

.page-heading p {
color: #718096;
margin: 0;
font-size: 14px;
}

.admin-actions,
.admin-profile {
display: flex;
align-items: center;
gap: 15px;
}

.notification-button {
border: 0;
background: #f1f6fc;
color: #173e68;
border-radius: 12px;
width: 43px;
height: 43px;
display: grid;
place-items: center;
cursor: pointer;
}

.notification-button svg {
width: 21px;
}

.admin-profile {
color: #183b63;
font-weight: bold;
}

.profile-icon {
width: 36px;
height: 36px;
}

.statistics {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 16px;
margin-bottom: 25px;
}

.stat-card {
background: white;
border-radius: 17px;
padding: 22px 18px;
display: flex;
align-items: center;
gap: 15px;
box-shadow: 0 4px 18px rgba(24, 55, 90, 0.05);
min-width: 0;
}

.stat-icon {
width: 52px;
height: 52px;
border-radius: 14px;
display: grid;
place-items: center;
flex-shrink: 0;
}

.stat-icon svg {
width: 26px;
height: 26px;
}

.stat-icon.blue {
color: #1d5d9c;
background: #e8f1fc;
}

.stat-icon.cyan {
color: #078bbd;
background: #e3f6fb;
}

.stat-icon.orange {
color: #d98727;
background: #fff2df;
}

.stat-icon.purple {
color: #7955b2;
background: #f1eafa;
}

.stat-info {
min-width: 0;
}

.stat-info h3 {
color: #53677f;
font-size: 13px;
margin: 0 0 8px;
}

.stat-info strong {
display: block;
color: #102f55;
font-size: 25px;
margin-bottom: 5px;
}

.stat-info p {
color: #8995a5;
font-size: 11px;
margin: 0;
line-height: 1.5;
}

.content-grid {
display: grid;
direction: ltr;
grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
gap: 18px;
align-items: stretch;
}

.panel {
  direction: rtl;
background: white;
border-radius: 18px;
padding: 22px;
box-shadow: 0 4px 18px rgba(24, 55, 90, 0.05);
min-width: 0;
}

.panel-heading {
display: flex;
align-items: center;
justify-content: space-between;
margin-bottom: 20px;
}

.panel-heading h2 {
color: #102f55;
font-size: 19px;
margin: 0 0 7px;
}

.panel-heading p {
color: #8995a5;
font-size: 12px;
margin: 0;
}

.heading-icon {
color: #168bd2;
width: 27px;
height: 27px;
}

.map-placeholder {
min-height: 330px;
height: calc(100% - 65px);
border-radius: 13px;
background: #eef4fa;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
text-align: center;
padding: 25px;
color: #61758d;
}

.map-placeholder-icon {
width: 42px;
height: 42px;
color: #168bd2;
margin-bottom: 15px;
}

.map-placeholder h3 {
color: #173e68;
font-size: 17px;
margin: 0 0 10px;
}

.map-placeholder p {
font-size: 13px;
line-height: 1.8;
max-width: 330px;
margin: 0;
}

.table-wrapper {
overflow-x: auto;
max-height: 390px;
overflow-y: auto;
}

table {
width: 100%;
border-collapse: collapse;
text-align: right;
white-space: nowrap;
}

thead {
background: #f0f4fa;
color: #183b63;
position: sticky;
top: 0;
}

th,
td {
padding: 13px 10px;
border-bottom: 1px solid #edf0f4;
font-size: 12px;
}

th {
font-weight: bold;
}

td {
color: #53677f;
}

.service-note {
display: flex;
align-items: center;
gap: 9px;
color: #476b8e;
background: #eef5fc;
border-radius: 10px;
padding: 12px;
margin-top: 15px;
font-size: 12px;
}

.service-note svg {
width: 18px;
height: 18px;
}

.dashboard-footer {
text-align: center;
color: #8b98a8;
font-size: 12px;
padding: 25px 10px 5px;
}

@media (max-width: 1100px) {
.statistics {
grid-template-columns: repeat(2, minmax(0, 1fr));
}

.content-grid {
grid-template-columns: 1fr;
}
}

@media (max-width: 650px) {
.dashboard {
padding: 12px;
}

.topbar {
align-items: flex-start;
flex-direction: column;
padding: 18px;
}

.statistics {
grid-template-columns: 1fr;
}
}
/* =================================
DARB - الوضع الداكن العام
================================= */

.app-layout.dark-mode {
background: #092D50;
color: #edf5ff;
}

.app-layout.dark-mode .dashboard {
background: #092D50;
}

/* الشريط العلوي */
.app-layout.dark-mode .topbar {
background: #103C64;
border: 1px solid #1c527d;
box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
}

.app-layout.dark-mode .page-heading h1 {
color: #ffffff;
}

.app-layout.dark-mode .page-heading p {
color: #b7cce0;
}

.app-layout.dark-mode .admin-profile {
color: #ffffff;
}

.app-layout.dark-mode .notification-button {
background: #174c75;
color: #ffffff;
}

/* بطاقات الإحصائيات */
.app-layout.dark-mode .stat-card {
background: #103C64;
border: 1px solid #1c527d;
box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
}

.app-layout.dark-mode .stat-info h3 {
color: #c5d7e9;
}

.app-layout.dark-mode .stat-info strong {
color: #ffffff;
}

.app-layout.dark-mode .stat-info p {
color: #a9bfd4;
}

/* بطاقات المحتوى */
.app-layout.dark-mode .panel {
background: #103C64;
border: 1px solid #1c527d;
box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
}

.app-layout.dark-mode .panel-heading h2 {
color: #ffffff;
}

.app-layout.dark-mode .panel-heading p {
color: #b7cce0;
}

/* جدول الخطوط */
.app-layout.dark-mode thead {
background: #174c75;
color: #ffffff;
}

.app-layout.dark-mode th,
.app-layout.dark-mode td {
border-bottom-color: #285477;
}

.app-layout.dark-mode td {
color: #d2e1ef;
}

/* ملاحظة التوقيت */
.app-layout.dark-mode .service-note {
background: #174c75;
color: #d5eaff;
}

/* الخريطة */
.app-layout.dark-mode .map-placeholder {
background: #0b3457;
color: #c5d7e9;
}

.app-layout.dark-mode .map-placeholder h3 {
color: #ffffff;
}

/* أسفل الصفحة */
.app-layout.dark-mode .dashboard-footer {
color: #a9bfd4;
}
.app-layout.dark-mode .monitoring-page .details-panel {
background: #103C64 !important;
border: 1px solid #285477 !important;
color: #ffffff !important;
}

.app-layout.dark-mode .monitoring-page .details-panel h2,
.app-layout.dark-mode .monitoring-page .details-panel strong {
color: #ffffff !important;
}

.app-layout.dark-mode .monitoring-page .details-panel .detail-label {
color: #c5d7e9 !important;
}

.app-layout.dark-mode .monitoring-page .details-panel .detail-row {
border-bottom-color: #285477 !important;
}

.app-layout.dark-mode .monitoring-page .details-panel .detail-row svg {
color: #65c5ff !important;
}
.app-layout.dark-mode .monitoring-page .routes-panel {
background: #103C64 !important;
border: 1px solid #285477 !important;
color: #ffffff !important;
}

.app-layout.dark-mode .monitoring-page .routes-panel h2 {
color: #ffffff !important;
}

.app-layout.dark-mode .monitoring-page .routes-panel .route-item {
background: #0b3457 !important;
border-color: #285477 !important;
color: #ffffff !important;
}
.app-layout.dark-mode .map-panel {
background: #103C64 !important;
border: 1px solid #285477 !important;
box-shadow: 0 5px 18px rgba(0, 0, 0, 0.15);
}

/* إبقاء مساحة الخريطة فاتحة */
.app-layout.dark-mode .map-container {
background: #e9eff4;
border: 1px solid #285477;
}

/* وضوح عنوان الخريطة */
.app-layout.dark-mode .map-heading h2 {
color: #ffffff !important;
}

.app-layout.dark-mode .map-heading p {
color: #d2e5f5 !important;
}

/* وضوح النصوص داخل البطاقات */
.app-layout.dark-mode .stat-card-heading {
color: #ffffff !important;
}

.app-layout.dark-mode .stat-card > strong {
color: #ffffff !important;
opacity: 1 !important;
}

.app-layout.dark-mode .stat-card > small {
color: #d2e5f5 !important;
opacity: 1 !important;
}

/* وضوح نصوص تفاصيل الخط */
.app-layout.dark-mode .detail-label {
color: #d2e5f5 !important;
}

.app-layout.dark-mode .detail-row strong {
color: #ffffff !important;
}

/* وضوح النصوص في قائمة الخطوط */
.app-layout.dark-mode .route-item-info strong {
color: #ffffff !important;
}

.app-layout.dark-mode .route-item-info span {
color: #d2e5f5 !important;
}

.app-layout.dark-mode .route-item-info small {
color: #72ceff !important;
}



</style>