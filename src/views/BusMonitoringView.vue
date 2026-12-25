<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { routes, stops, serviceHours } from '../data/transportData.js'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import {
BusFront,
MapPin,
Bell,
UserCircle,
Route as RouteIcon,
Clock3,
Search,
UserRound,
CalendarDays,
Timer,
Wrench,
Navigation,
MapPinned
} from 'lucide-vue-next'

// الخط المختار
const selectedRouteCode = ref('DBD-01')
const searchText = ref('')
const mapElement = ref(null)

let map = null
let mapLayers = []

// الخطوط والبحث
const filteredRoutes = computed(() => {
const search = searchText.value.trim().toLowerCase()

if (!search) return routes

return routes.filter(route =>
route.name.toLowerCase().includes(search) ||
route.code.toLowerCase().includes(search)
)
})

const selectedRoute = computed(() =>
routes.find(route => route.code === selectedRouteCode.value) || routes[0]
)

// عدد الحافلات المخصصة حسب بيانات المشروع
const totalAssignedBuses = computed(() =>
routes.reduce((total, route) => total + (Number(route.busesAssigned) || 0), 0)
)

// عدد نقاط التوقف المسجلة
const totalStops = computed(() => stops.length)

// محطات الخط المختار مع الوجهات
const selectedStops = computed(() => {
if (!selectedRoute.value) return []

const names = [
...selectedRoute.value.stops,
...selectedRoute.value.destinations
]

const uniqueNames = [...new Set(names)]

return uniqueNames.map(name => {
return stops.find(stop => stop.name.trim() === name.trim())
}).filter(Boolean)
})

// النقاط التي لديها إحداثيات رقمية
const mappedStops = computed(() =>
selectedStops.value.filter(stop =>
stop.latitude !== null &&
stop.longitude !== null &&
stop.coordinatesStatus !== 'invalid_verify'
)
)

// اختيار خط
function selectRoute(route) {
selectedRouteCode.value = route.code
}

// تنظيف الطبقات القديمة
function clearMapLayers() {
if (!map) return

mapLayers.forEach(layer => map.removeLayer(layer))
mapLayers = []
}

// رسم محطات الخط المختار
async function drawSelectedRoute() {
if (!map || !selectedRoute.value) return

clearMapLayers()

const points = []

mappedStops.value.forEach((stop, index) => {
const point = [stop.latitude, stop.longitude]
points.push(point)

const marker = L.circleMarker(point, {
radius: 8,
color: '#ffffff',
weight: 3,
fillColor: index === 0 ? '#168bd2' : '#e58b2a',
fillOpacity: 1
})
.addTo(map)
.bindPopup(`
<div dir="rtl" style="font-family:Arial;text-align:right">
<strong>${stop.name}</strong>
<br>
<span>نقطة ${index + 1}</span>
</div>
`)

mapLayers.push(marker)
})

// رسم المسار الحقيقي عبر الطرق
if (points.length >= 2) {
try {
const coordinates = points
.map(([lat, lng]) => `${lng},${lat}`)
.join(';')

const response = await fetch(
`https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
)

if (!response.ok) {
throw new Error('تعذر الاتصال بخدمة المسارات')
}

const data = await response.json()

if (data.code !== 'Ok' || !data.routes.length) {
throw new Error('لم يتم العثور على مسار')
}

const roadPoints = data.routes[0].geometry.coordinates.map(
([lng, lat]) => [lat, lng]
)

const line = L.polyline(roadPoints, {
color: '#168bd2',
weight: 5,
opacity: 0.9
}).addTo(map)

mapLayers.push(line)

map.fitBounds(line.getBounds(), {
padding: [35, 35],
maxZoom: 14
})

} catch (error) {
console.error('خطأ في رسم مسار الطريق:', error)
}
}
}

// إنشاء الخريطة
onMounted(async () => {
await nextTick()

if (!mapElement.value) return

map = L.map(mapElement.value).setView([31.6167, -2.2167], 12)

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
attribution: '&copy; OpenStreetMap contributors'
}).addTo(map)

drawSelectedRoute()
})

// تحديث الخريطة عند اختيار خط آخر
watch(selectedRouteCode, async () => {
await nextTick()
drawSelectedRoute()
})

// تنظيف الخريطة عند مغادرة الصفحة
onBeforeUnmount(() => {
if (map) {
map.remove()
map = null
mapLayers = []
}
})
</script>

<template>
<div class="monitoring-page" dir="rtl">


<!-- إحصائيات الحافلات -->
<section class="statistics-panel">

<div class="statistics-grid">

<article class="stat-card total-card">
<div class="stat-card-heading">
<BusFront />
<span>إجمالي الحافلات المخصصة</span>
</div>
<strong>51</strong>
<small>حسب توزيع الحافلات على الخطوط</small>
</article>

<article class="stat-card moving-card">
<div class="stat-card-heading">
<Navigation />
<span>في الطريق</span>
</div>
<strong>غير متاح</strong>
<small>بانتظار بيانات التتبع المباشر</small>
</article>

<article class="stat-card delayed-card">
<div class="stat-card-heading">
<Clock3 />
<span>متأخرة</span>
</div>
<strong>غير متاح</strong>
<small>بانتظار بيانات المواعيد الفعلية</small>
</article>

<article class="stat-card offline-card">
<div class="stat-card-heading">
<Wrench />
<span>خارج الخدمة</span>
</div>
<strong>غير متاح</strong>
<small>بانتظار بيانات حالة الحافلات</small>
</article>

</div>



</section>
<!-- الجزء الرئيسي -->
<section class="monitoring-content">

<!-- قائمة الخطوط -->
<aside class="routes-panel">

<div class="panel-title">
<h2>قائمة الحافلات والخطوط</h2>
<BusFront :size="27" />
</div>

<div class="search-box">
<input
v-model="searchText"
type="text"
placeholder="بحث عن خط..."
/>
<Search :size="22" />
</div>

<div class="routes-list">

<button
v-for="route in filteredRoutes"
:key="route.code"
class="route-item"
:class="{ selected: selectedRouteCode === route.code }"
@click="selectRoute(route)"
>

<span class="route-indicator"></span>

<div class="route-item-info">
<strong>{{ route.name }}</strong>
<span>الخط {{ route.routeNumber }}</span>
<small>{{ route.busesAssigned }} حافلات مخصصة</small>
</div>

<BusFront :size="27" />

</button>

<p v-if="filteredRoutes.length === 0" class="empty-message">
لا توجد نتائج مطابقة للبحث.
</p>

</div>

<div class="routes-footer">
<RouteIcon :size="18" />
<span>{{ routes.length }} خطاً مسجلاً</span>
</div>

</aside>

<!-- الخريطة -->
<section class="map-panel">

<div class="map-heading">
<div>
<h2>خريطة الخطوط والمحطات</h2>
<p>محطات الخط المحدد: {{ selectedRoute?.name }}</p>
</div>

<MapPinned :size="25" />
</div>

<div class="map-container">

<div ref="mapElement" class="leaflet-map"></div>

<div class="map-notice">
<MapPin :size="15" />
<span>مواقع المحطات المسجلة - بعضها يحتاج إلى التحقق</span>
</div>

</div>

<div class="map-legend">
<span><i class="blue-dot"></i> نقطة البداية</span>
<span><i class="orange-dot"></i> محطة أو وجهة</span>
</div>

</section>

<!-- تفاصيل الخط -->
<section class="details-panel">

<div class="details-heading">

<div class="bus-title">
<BusFront :size="31" />
<h2>{{ selectedRoute?.name }}</h2>
</div>

<span class="status-badge">
بيانات التتبع غير متاحة
</span>

</div>

<div class="detail-row">
<RouteIcon />
<span class="detail-label">رمز الخط:</span>
<strong>{{ selectedRoute?.code }}</strong>
</div>

<div class="detail-row">
<BusFront />
<span class="detail-label">الحافلات المخصصة:</span>
<strong>{{ selectedRoute?.busesAssigned }}</strong>
</div>

<div class="detail-row">
<MapPin />
<span class="detail-label">عدد المحطات:</span>
<strong>{{ selectedRoute?.stops.length }}</strong>
</div>

<div class="detail-row">
<Navigation />
<span class="detail-label">الوجهة:</span>
<strong>{{ selectedRoute?.destinations.join(' ← ') }}</strong>
</div>

<div class="detail-row">
<Clock3 />
<span class="detail-label">بداية الخدمة:</span>
<strong>{{ serviceHours.start }}</strong>
</div>

<div class="detail-row">
<Timer />
<span class="detail-label">نهاية الخدمة:</span>
<strong>{{ serviceHours.end }}</strong>
</div>

<div class="detail-row">
<UserRound />
<span class="detail-label">اسم السائق:</span>
<strong class="unavailable">بانتظار بيانات النظام</strong>
</div>

<div class="detail-row">
<CalendarDays />
<span class="detail-label">موعد الانطلاق الفعلي:</span>
<strong class="unavailable">غير متاح</strong>
</div>

<div class="detail-row">
<MapPin />
<span class="detail-label">الموقع الحالي:</span>
<strong class="unavailable">بانتظار GPS</strong>
</div>

</section>

</section>



<footer class="monitoring-footer">
نظام DARB - إدارة النقل الجامعي - جامعة طاهري محمد، بشار
</footer>

</div>
</template>

<style scoped>
.monitoring-page {
width: 100%;
min-width: 0;
color: #172b4d;
display: flex;
flex-direction: column;
gap: 20px;
font-family: Arial, sans-serif;
}

/* الشريط العلوي */
.monitoring-topbar {
min-height: 105px;
padding: 18px 25px;
background: #ffffff;
border-radius: 18px;
box-shadow: 0 5px 18px rgba(29, 61, 105, 0.08);
display: flex;
align-items: center;
justify-content: space-between;
gap: 20px;
}

.heading-title {
display: flex;
align-items: center;
gap: 12px;
color: #122d52;
}

.heading-title svg {
color: #102e55;
}

.heading-title h1 {
font-size: 29px;
margin: 0;
font-weight: 800;
}

.heading p {
margin: 8px 0 0;
color: #74839a;
font-size: 14px;
font-weight: 600;
}

.heading p span {
padding: 0 8px;
}

.admin-actions {
display: flex;
align-items: center;
gap: 20px;
}

.admin-profile {
display: flex;
align-items: center;
gap: 9px;
font-weight: 700;
}

.admin-profile svg {
color: #647a98;
}

.notification {
position: relative;
padding: 8px;
border-right: 1px solid #e4eaf1;
}

.notification-dot {
position: absolute;
top: 5px;
right: 8px;
width: 9px;
height: 9px;
border-radius: 50%;
background: #ef4444;
}

/* توزيع المحتوى */
.monitoring-content {
display: grid;
direction: ltr;
grid-template-columns: minmax(230px, 0.95fr) minmax(300px, 1.7fr) minmax(290px, 1.2fr);
gap: 14px;
align-items: stretch;
}

/* البطاقات العامة */
.routes-panel,
.map-panel,
.details-panel {
background: #ffffff;
border-radius: 19px;
box-shadow: 0 5px 18px rgba(29, 61, 105, 0.08);
border: 1px solid #edf1f6;
}

.statistics-panel {
background: transparent;
border: none;
box-shadow: none;
border-radius: 0;
}


.routes-panel,
.details-panel {
padding: 18px;
}

.panel-title,
.map-heading,
.statistics-heading {
display: flex;
align-items: center;
justify-content: space-between;
gap: 10px;
}

.panel-title {
margin-bottom: 18px;
}

.panel-title h2,
.map-heading h2,
.statistics-heading h2 {
margin: 0;
font-size: 19px;
font-weight: 800;
}

.panel-title svg,
.map-heading svg,
.statistics-heading svg {
color: #168bd2;
}

/* البحث */
.search-box {
display: flex;
align-items: center;
background: #f1f4f9;
border-radius: 12px;
padding: 0 12px;
height: 46px;
margin-bottom: 16px;
color: #64748b;
}

.search-box input {
border: 0;
outline: none;
background: transparent;
width: 100%;
min-width: 0;
font-family: inherit;
font-size: 14px;
color: #172b4d;
}

.search-box input::placeholder {
color: #8190a5;
}

/* قائمة الخطوط */
.routes-list {
display: flex;
flex-direction: column;
gap: 10px;
max-height: 480px;
overflow-y: auto;
padding: 2px 3px;
}

.route-item {
width: 100%;
min-height: 75px;
border: 1px solid #e8edf4;
background: #ffffff;
border-radius: 14px;
padding: 10px;
display: flex;
align-items: center;
gap: 10px;
text-align: right;
font-family: inherit;
cursor: pointer;
color: #172b4d;
transition: 0.2s;
}

.route-item:hover {
border-color: #168bd2;
background: #f5faff;
}

.route-item.selected {
border: 2px solid #168bd2;
background: #eaf5ff;
}

.route-item > svg {
color: #168bd2;
flex-shrink: 0;
}

.route-indicator {
width: 12px;
height: 12px;
border-radius: 50%;
background: #94a3b8;
flex-shrink: 0;
}

.route-item.selected .route-indicator {
background: #168bd2;
}

.route-item-info {
flex: 1;
min-width: 0;
display: flex;
flex-direction: column;
gap: 5px;
}

.route-item-info strong {
font-size: 14px;
}

.route-item-info span {
color: #64748b;
font-size: 13px;
}

.route-item-info small {
color: #168bd2;
font-size: 11px;
}

.routes-footer {
display: flex;
gap: 8px;
align-items: center;
color: #64748b;
font-size: 13px;
margin-top: 16px;
padding-top: 13px;
border-top: 1px solid #edf1f6;
}

.empty-message {
color: #8492a6;
text-align: center;
font-size: 13px;
padding: 20px 5px;
}

/* الخريطة */
.map-panel {
padding: 14px;
min-width: 0;
}

.map-heading {
padding: 3px 5px 13px;
}

.map-heading p {
margin: 6px 0 0;
color: #8290a4;
font-size: 12px;
}

.map-container {
position: relative;
width: 100%;
height: 430px;
border-radius: 15px;
overflow: hidden;
background: #e9eff4;
}

.leaflet-map {
width: 100%;
height: 100%;
z-index: 1;
}

.map-notice {
position: absolute;
bottom: 12px;
right: 12px;
z-index: 500;
background: rgba(255, 255, 255, 0.94);
border-radius: 9px;
padding: 8px 10px;
display: flex;
align-items: center;
gap: 6px;
font-size: 11px;
color: #64748b;
box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.map-legend {
display: flex;
gap: 20px;
padding: 13px 5px 2px;
color: #64748b;
font-size: 12px;
}

.map-legend span {
display: flex;
align-items: center;
gap: 7px;
}

.blue-dot,
.orange-dot {
width: 9px;
height: 9px;
border-radius: 50%;
}

.blue-dot {
background: #168bd2;
}

.orange-dot {
background: #e58b2a;
}

/* تفاصيل الخط */
.details-panel {
min-width: 0;
}

.details-heading {
display: flex;
flex-wrap: wrap;
align-items: center;
justify-content: space-between;
gap: 10px;
padding-bottom: 15px;
border-bottom: 1px solid #edf1f6;
margin-bottom: 7px;
}

.bus-title {
display: flex;
align-items: center;
gap: 9px;
}

.bus-title svg {
color: #168bd2;
}

.bus-title h2 {
font-size: 19px;
margin: 0;
}

.status-badge {
background: #fff5e8;
color: #b97718;
padding: 7px 10px;
border-radius: 20px;
font-size: 11px;
font-weight: 700;
}

.detail-row {
display: flex;
align-items: center;
gap: 9px;
min-height: 47px;
border-bottom: 1px solid #edf1f6;
font-size: 13px;
}

.detail-row > svg {
width: 19px;
height: 19px;
color: #243e61;
flex-shrink: 0;
}

.detail-label {
color: #64748b;
flex: 1;
}

.detail-row strong {
font-size: 13px;
text-align: left;
}

.detail-row strong.unavailable {
color: #a0aabc;
font-size: 11px;
}

/* الإحصائيات */
.statistics-panel {
padding: 0;
}

.statistics-heading {
margin-bottom: 17px;
}

.statistics-grid {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 12px;
margin-bottom: 0;
}

.stat-card {
min-height: 85px;
padding: 12px 16px;
border-radius: 15px;
display: flex;
flex-direction: column;
align-items: flex-start;
justify-content: center;
gap: 8px;
overflow: hidden;
background: #ffffff;
border: 1px solid #edf0f4;
box-shadow: 0 2px 8px rgba(29, 61, 105, 0.05);
transition: transform 0.2s ease, box-shadow 0.2s ease;
}


.stat-card:hover {
transform: translateY(-3px);
box-shadow: 0 5px 15px rgba(29, 61, 105, 0.10);
}

.stat-card-heading {
display: flex;
align-items: center;
justify-content: flex-start;
gap: 12px;
font-size: 13px;
font-weight: 700;
color: #526176;
}

.stat-card-heading svg {
width: 22px;
height: 22px;
flex-shrink: 0;
padding: 11px;
box-sizing: content-box;
border-radius: 50%;
background: #eaf3ff;
color: #3186b7;
}
.stat-card > strong {
font-size: 24px;
font-weight: 900;
text-align: center;
}

.stat-card > strong {
font-size: 25px;
font-weight: 800;
text-align: right;
color: #263b55;
}

.stat-card > small {
font-size: 11px;
text-align: right;
line-height: 1.6;
color: #8b98a9;
}

.total-card,
.moving-card,
.delayed-card,
.offline-card {
background: #ffffff;
color: #263b55;
border: 1px solid #edf0f4;
}

.total-card .stat-card-heading svg {
background: #eaf3ff;
color: #3186b7;
}

.moving-card .stat-card-heading svg {
background: #e8f8f1;
color: #249b70;
}

.delayed-card .stat-card-heading svg {
background: #fff3e6;
color: #e58a32;
}

.offline-card .stat-card-heading svg {
background: #f0f2f5;
color: #7b8798;
}


.offline-card {
background: #ffffff;
color: #263b55;
}

.data-summary {
display: flex;
flex-wrap: wrap;
gap: 20px;
padding-top: 15px;
margin-top: 15px;
border-top: 1px solid #edf1f6;
color: #718096;
font-size: 12px;
}

.data-summary span {
display: flex;
align-items: center;
gap: 6px;
}

.monitoring-footer {
text-align: center;
color: #8793a5;
font-size: 12px;
padding: 5px 0 12px;
}

/* الشاشات المتوسطة */
@media (max-width: 1100px) {
.monitoring-content {
grid-template-columns: minmax(210px, 0.8fr) minmax(280px, 1.3fr);
}

.details-panel {
grid-column: 1 / -1;
}

.statistics-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
}
}

/* الهواتف والشاشات الصغيرة */
@media (max-width: 650px) {
.monitoring-topbar {
padding: 15px;
min-height: 85px;
}

.heading-title h1 {
font-size: 20px;
}

.admin-profile span {
display: none;
}

.monitoring-content {
grid-template-columns: 1fr;
}

.details-panel {
grid-column: auto;
}

.routes-list {
max-height: 280px;
}

.map-container {
height: 330px;
}

.statistics-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
}

.data-summary {
flex-direction: column;
gap: 10px;
}
}
/* =========================================
DARB - DARK MODE
مراقبة الحافلات
========================================= */

/* البطاقات الرئيسية */
:global(.app-layout.dark-mode) .monitoring-page .routes-panel,
:global(.app-layout.dark-mode) .monitoring-page .details-panel,
:global(.app-layout.dark-mode) .monitoring-page .map-panel {
background: #103C64 !important;
border: 1px solid #285477 !important;
color: #ffffff !important;
box-shadow: 0 5px 18px rgba(0, 0, 0, 0.15);
}

/* عناوين البطاقات */
:global(.app-layout.dark-mode) .monitoring-page .panel-title h2,
:global(.app-layout.dark-mode) .monitoring-page .map-heading h2,
:global(.app-layout.dark-mode) .monitoring-page .bus-title h2 {
color: #ffffff !important;
}

/* أيقونات العناوين */
:global(.app-layout.dark-mode) .monitoring-page .panel-title svg,
:global(.app-layout.dark-mode) .monitoring-page .map-heading svg,
:global(.app-layout.dark-mode) .monitoring-page .bus-title svg {
color: #65c5ff !important;
}

/* وصف الخريطة */
:global(.app-layout.dark-mode) .monitoring-page .map-heading p {
color: #c5d7e9 !important;
}

/* بطاقات الإحصائيات */
:global(.app-layout.dark-mode) .monitoring-page .stat-card {
background: #103C64 !important;
border: 1px solid #285477 !important;
color: #ffffff !important;
}

/* عناوين الإحصائيات */
:global(.app-layout.dark-mode) .monitoring-page .stat-card-heading,
:global(.app-layout.dark-mode) .monitoring-page .stat-card-heading span {
color: #ffffff !important;
}

/* أرقام الإحصائيات */
:global(.app-layout.dark-mode) .monitoring-page .stat-card > strong {
color: #ffffff !important;
opacity: 1 !important;
}

/* وصف الإحصائيات */
:global(.app-layout.dark-mode) .monitoring-page .stat-card > small {
color: #c5d7e9 !important;
opacity: 1 !important;
}

/* أيقونات الإحصائيات - نحافظ على ألوانها */
:global(.app-layout.dark-mode) .monitoring-page .stat-card-heading svg {
filter: brightness(1.1);
}

/* مربع البحث */
:global(.app-layout.dark-mode) .monitoring-page .search-box {
background: #092D50 !important;
border: 1px solid #285477;
color: #ffffff;
}

:global(.app-layout.dark-mode) .monitoring-page .search-box input {
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .search-box input::placeholder {
color: #a9bfd4 !important;
}

/* قائمة الخطوط */
:global(.app-layout.dark-mode) .monitoring-page .route-item {
background: #0b3457 !important;
border: 1px solid #285477;
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item:hover {
background: #174c75 !important;
border-color: #65c5ff;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item.selected {
background: #17517d !important;
border: 2px solid #25a9ed !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item-info strong {
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item-info span {
color: #c5d7e9 !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item-info small {
color: #65c5ff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item > svg {
color: #65c5ff !important;
}

/* أسفل قائمة الخطوط */
:global(.app-layout.dark-mode) .monitoring-page .routes-footer {
color: #c5d7e9 !important;
border-top-color: #285477 !important;
}

:global(.app-layout.dark-mode) .monitoring-page .empty-message {
color: #c5d7e9 !important;
}

/* تفاصيل الخط */
:global(.app-layout.dark-mode) .monitoring-page .details-heading {
border-bottom-color: #285477 !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-row {
border-bottom-color: #285477 !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-row > svg {
color: #65c5ff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-label {
color: #c5d7e9 !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-row strong {
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-row strong.unavailable {
color: #a9bfd4 !important;
}

/* شارة حالة التتبع */
:global(.app-layout.dark-mode) .monitoring-page .status-badge {
background: #594323 !important;
color: #ffd18a !important;
}

/* تذييل الصفحة */
:global(.app-layout.dark-mode) .monitoring-page .monitoring-footer {
color: #c5d7e9 !important;
}

/* الخريطة تبقى فاتحة كما طلبت */
:global(.app-layout.dark-mode) .monitoring-page .map-container {
background: #e9eff4;
}

/* نافذة معلومات المحطات */
:deep(.leaflet-popup-content-wrapper),
:deep(.leaflet-popup-tip) {
background: #103C64;
color: #ffffff;
}

:deep(.leaflet-popup-content) {
color: #ffffff;
}


/* تحسين وضوح النصوص وإطار الخريطة في الوضع الداكن */

/* إطار بطاقة الخريطة */
:global(.app-layout.dark-mode) .monitoring-page .map-panel {
background: #103C64 !important;
border: 2px solid #2875a5 !important;
box-shadow: 0 5px 18px rgba(0, 0, 0, 0.2);
}

/* إبقاء الخريطة نفسها فاتحة */
:global(.app-layout.dark-mode) .monitoring-page .map-container {
background: #e9eff4 !important;
border: 3px solid #092D50 !important;
box-sizing: border-box;
}

/* وضوح عناوين البطاقات */
:global(.app-layout.dark-mode) .monitoring-page .panel-title h2,
:global(.app-layout.dark-mode) .monitoring-page .map-heading h2,
:global(.app-layout.dark-mode) .monitoring-page .bus-title h2 {
color: #ffffff !important;
}

/* وضوح تفاصيل الخط */
:global(.app-layout.dark-mode) .monitoring-page .detail-label {
color: #d7eaff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .detail-row strong {
color: #ffffff !important;
}

/* وضوح قائمة الخطوط */
:global(.app-layout.dark-mode) .monitoring-page .route-item-info strong {
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item-info span {
color: #d7eaff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .route-item-info small {
color: #75d0ff !important;
}

/* وضوح الإحصائيات */
:global(.app-layout.dark-mode) .monitoring-page .stat-card-heading,
:global(.app-layout.dark-mode) .monitoring-page .stat-card > strong {
color: #ffffff !important;
}

:global(.app-layout.dark-mode) .monitoring-page .stat-card > small {
color: #d7eaff !important;
}


</style>

