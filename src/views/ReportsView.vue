<script setup>
import { ref, computed } from 'vue'
import {
BusFront,
CalendarDays,
Clock,
CircleCheck,
CircleX,
ChartColumn,
Download,
Wrench,
Activity,
FileSpreadsheet
} from 'lucide-vue-next'

// هذه القوائم ستُربط لاحقاً ببيانات Backend.
// لا نضع فيها رحلات أو حافلات وهمية.
const trips = ref([])
const buses = ref([])

const startDate = ref('')
const endDate = ref('')

const selectedPeriod = ref('all')

const filteredTrips = computed(() => {
return trips.value.filter(trip => {
const tripDate = trip.date || ''

if (startDate.value && tripDate < startDate.value) return false
if (endDate.value && tripDate > endDate.value) return false

return true
})
})

const totalTrips = computed(() => filteredTrips.value.length)

const completedTrips = computed(() =>
filteredTrips.value.filter(trip => trip.status === 'completed').length
)

const delayedTrips = computed(() =>
filteredTrips.value.filter(trip => trip.status === 'delayed').length
)

const cancelledTrips = computed(() =>
filteredTrips.value.filter(trip => trip.status === 'cancelled').length
)

const runningTrips = computed(() =>
filteredTrips.value.filter(trip => trip.status === 'in_progress').length
)

const notStartedTrips = computed(() =>
filteredTrips.value.filter(trip => trip.status === 'not_started').length
)

const inServiceBuses = computed(() =>
buses.value.filter(bus => bus.status === 'in_service').length
)

const outOfServiceBuses = computed(() =>
buses.value.filter(bus => bus.status === 'out_of_service').length
)

const maintenanceBuses = computed(() =>
buses.value.filter(bus => bus.status === 'maintenance').length
)

const punctualTrips = computed(() =>
filteredTrips.value.filter(
trip => trip.status !== 'cancelled' && trip.onTime === true
).length
)

const measurableTrips = computed(() =>
filteredTrips.value.filter(
trip => trip.status !== 'cancelled' &&
typeof trip.onTime === 'boolean'
).length
)

const punctualityRate = computed(() => {
if (!measurableTrips.value) return null

return Math.round(
punctualTrips.value / measurableTrips.value * 100
)
})

const hasTripData = computed(() => totalTrips.value > 0)
const hasBusData = computed(() => buses.value.length > 0)

const tripChart = computed(() => {
const total = totalTrips.value

if (!total) return 'conic-gradient(#edf1f6 0% 100%)'

const completed = completedTrips.value / total * 100
const delayed = delayedTrips.value / total * 100
const cancelled = cancelledTrips.value / total * 100

return `conic-gradient(
#159b53 0% ${completed}%,
#f39a16 ${completed}% ${completed + delayed}%,
#e23b45 ${completed + delayed}% ${completed + delayed + cancelled}%,
#1685dc ${completed + delayed + cancelled}% 100%
)`
})

function formatRate(value) {
return value === null ? '—' : `${value}%`
}

function exportReport() {
const headers = [
'رقم الرحلة',
'التاريخ',
'رقم الخط',
'رقم الحافلة',
'السائق',
'الحالة',
'الالتزام بالمواعيد'
]

const statusLabels = {
completed: 'مكتملة',
delayed: 'متأخرة',
cancelled: 'ملغاة',
in_progress: 'جارية',
not_started: 'لم تنطلق'
}

const rows = filteredTrips.value.map(trip => [
trip.id || '',
trip.date || '',
trip.routeCode || '',
trip.busNumber || '',
trip.driverName || '',
statusLabels[trip.status] || trip.status || '',
typeof trip.onTime === 'boolean'
? (trip.onTime ? 'ملتزمة' : 'غير ملتزمة')
: 'غير محدد'
])

const escapeCSV = value =>
`"${String(value ?? '').replace(/"/g, '""')}"`

const csv = '\uFEFF' + [
headers.map(escapeCSV).join(','),
...rows.map(row => row.map(escapeCSV).join(','))
].join('\n')

const blob = new Blob([csv], {
type: 'text/csv;charset=utf-8;'
})

const url = URL.createObjectURL(blob)
const link = document.createElement('a')

link.href = url
link.download = 'DARB-operational-report.csv'
link.click()

URL.revokeObjectURL(url)
}
</script>

<template>
<section class="reports-page" dir="rtl">



<!-- اختيار الفترة والتصدير -->
<div class="filters-panel">

<div class="date-range">

<div class="date-input">
<CalendarDays />
<label for="start-date">من</label>
<input
id="start-date"
v-model="startDate"
type="date"
/>
</div>

<span class="date-separator">إلى</span>

<div class="date-input">
<CalendarDays />
<label for="end-date">إلى</label>
<input
id="end-date"
v-model="endDate"
type="date"
/>
</div>

</div>

<button class="export-button" @click="exportReport">
<Download />
تصدير التقرير
</button>

</div>

<!-- مؤشرات الرحلات -->
<div class="statistics-grid">

<article class="stat-card blue-card">
<div class="stat-header">
<span>إجمالي الرحلات</span>
<BusFront />
</div>

<strong>{{ hasTripData ? totalTrips : '—' }}</strong>
<small>حسب الفترة المحددة</small>
</article>

<article class="stat-card green-card">
<div class="stat-header">
<span>الرحلات المكتملة</span>
<CircleCheck />
</div>

<strong>{{ hasTripData ? completedTrips : '—' }}</strong>
<small>الرحلات التي اكتملت</small>
</article>

<article class="stat-card red-card">
<div class="stat-header">
<span>الرحلات المتأخرة</span>
<Clock />
</div>

<strong>{{ hasTripData ? delayedTrips : '—' }}</strong>
<small>الرحلات المسجلة كمتأخرة</small>
</article>

<article class="stat-card orange-card">
<div class="stat-header">
<span>الرحلات الملغاة</span>
<CircleX />
</div>

<strong>{{ hasTripData ? cancelledTrips : '—' }}</strong>
<small>الرحلات المسجلة كملغاة</small>
</article>

</div>

<!-- الرسوم البيانية -->
<div class="charts-grid">

<!-- حالة الرحلات -->
<article class="report-card">

<div class="card-heading">
<div>
<h3>حالة الرحلات</h3>
<p>توزيع الرحلات حسب حالتها</p>
</div>

<BusFront />
</div>

<div v-if="hasTripData" class="trip-chart-area">

<div class="donut-chart" :style="{ background: tripChart }">
<div class="donut-center">
<strong>{{ totalTrips }}</strong>
<span>رحلة</span>
</div>
</div>

<div class="chart-legend">

<div class="legend-item">
<span class="legend-color completed-color"></span>
<span>مكتملة</span>
<strong>{{ completedTrips }}</strong>
</div>

<div class="legend-item">
<span class="legend-color delayed-color"></span>
<span>متأخرة</span>
<strong>{{ delayedTrips }}</strong>
</div>

<div class="legend-item">
<span class="legend-color cancelled-color"></span>
<span>ملغاة</span>
<strong>{{ cancelledTrips }}</strong>
</div>

<div class="legend-item">
<span class="legend-color running-color"></span>
<span>جارية أو لم تنطلق</span>
<strong>{{ runningTrips + notStartedTrips }}</strong>
</div>

</div>

</div>

<div v-else class="empty-chart">
<div class="empty-chart-icon">
<ChartColumn />
</div>
<strong>لا توجد بيانات للرحلات حالياً</strong>
<p>سيظهر المخطط تلقائياً بعد تسجيل الرحلات وربط بيانات التشغيل.</p>
</div>

</article>

<!-- حالة الحافلات -->
<article class="report-card">

<div class="card-heading">
<div>
<h3>حالة الحافلات</h3>
<p>حالة أسطول الحافلات المسجلة</p>
</div>

<BusFront />
</div>

<div v-if="hasBusData" class="bus-status-grid">

<div class="bus-status-item service-item">
<div class="bus-status-heading">
<span>في الخدمة</span>
<BusFront />
</div>
<strong>{{ inServiceBuses }}</strong>
</div>

<div class="bus-status-item maintenance-item">
<div class="bus-status-heading">
<span>في الصيانة</span>
<Wrench />
</div>
<strong>{{ maintenanceBuses }}</strong>
</div>

<div class="bus-status-item stopped-item">
<div class="bus-status-heading">
<span>خارج الخدمة</span>
<CircleX />
</div>
<strong>{{ outOfServiceBuses }}</strong>
</div>

</div>

<div v-else class="empty-chart">
<div class="empty-chart-icon">
<BusFront />
</div>
<strong>لا توجد بيانات لحالة الحافلات</strong>
<p>ستظهر حالة الحافلات بعد ربط سجلات الأسطول وبيانات التشغيل.</p>
</div>

</article>

</div>

<!-- الالتزام بالمواعيد -->
<article class="report-card punctuality-card">

<div class="card-heading">
<div>
<h3>نسبة الالتزام بالمواعيد</h3>
<p>قياس الرحلات المنفذة في موعدها المحدد</p>
</div>

<CalendarDays />
</div>

<div v-if="punctualityRate !== null" class="punctuality-content">

<div class="rate-circle">
<strong>{{ punctualityRate }}%</strong>
<span>نسبة الالتزام</span>
</div>

<div class="rate-details">
<p>
الرحلات الملتزمة:
<strong>{{ punctualTrips }}</strong>
</p>

<p>
الرحلات القابلة للتقييم:
<strong>{{ measurableTrips }}</strong>
</p>

<div class="rate-progress">
<div :style="{ width: `${punctualityRate}%` }"></div>
</div>
</div>

</div>

<div v-else class="empty-rate">
<Activity />
<div>
<strong>نسبة الالتزام غير متوفرة حالياً</strong>
<p>نحتاج إلى مواعيد الرحلات الفعلية والمبرمجة لحساب هذا المؤشر.</p>
</div>
</div>

</article>

<!-- تفاصيل إضافية للرحلات -->
<article class="report-card additional-card">

<div class="card-heading">
<div>
<h3>مؤشرات تشغيل إضافية</h3>
<p>بيانات ستُحسب تلقائياً عند توفر سجلات التشغيل</p>
</div>

<Activity />
</div>

<div class="additional-grid">

<div class="additional-item">
<Clock />
<span>الرحلات الجارية</span>
<strong>{{ hasTripData ? runningTrips : '—' }}</strong>
</div>

<div class="additional-item">
<CalendarDays />
<span>الرحلات التي لم تنطلق</span>
<strong>{{ hasTripData ? notStartedTrips : '—' }}</strong>
</div>

<div class="additional-item">
<FileSpreadsheet />
<span>الرحلات القابلة لتقييم الالتزام</span>
<strong>{{ hasTripData ? measurableTrips : '—' }}</strong>
</div>

</div>

</article>

<div class="page-footer">
<span>DARB - نظام إدارة النقل الجامعي</span>
<span>التقارير تعتمد على بيانات التشغيل الفعلية</span>
</div>

</section>
</template>

<style scoped>
.reports-page {
width: 100%;
color: #172d4d;
}

.page-heading {
margin-bottom: 20px;
}

.heading-title {
display: flex;
align-items: center;
gap: 13px;
}

.heading-icon {
width: 48px;
height: 48px;
display: grid;
place-items: center;
border-radius: 13px;
background: #e8f2ff;
color: #0878cf;
}

.heading-icon svg {
width: 27px;
height: 27px;
}

.heading-title h2 {
margin: 0 0 5px;
font-size: 22px;
color: #172d4d;
}

.heading-title p {
margin: 0;
color: #8290a3;
font-size: 12px;
}

.filters-panel {
display: flex;
align-items: center;
justify-content: space-between;
gap: 15px;
flex-wrap: wrap;
padding: 15px;
margin-bottom: 19px;
border: 1px solid #e8edf4;
border-radius: 15px;
background: white;
box-shadow: 0 3px 12px rgba(31, 56, 85, 0.04);
}

.date-range {
display: flex;
align-items: center;
gap: 10px;
flex-wrap: wrap;
}

.date-input {
display: flex;
align-items: center;
gap: 8px;
padding: 10px;
border: 1px solid #e1e7ef;
border-radius: 9px;
}

.date-input svg {
width: 18px;
color: #0878cf;
}

.date-input label {
color: #64768c;
font-size: 12px;
}

.date-input input {
max-width: 145px;
border: none;
outline: none;
color: #263b55;
font-family: inherit;
font-size: 12px;
}

.date-separator {
color: #8b98a9;
font-size: 12px;
}

.export-button {
display: flex;
align-items: center;
justify-content: center;
gap: 9px;
min-height: 43px;
padding: 0 17px;
border: 1px solid #e99120;
border-radius: 10px;
background: white;
color: #df8718;
font-family: inherit;
font-weight: 800;
cursor: pointer;
}

.export-button:hover {
background: #fff5e8;
}

.export-button svg {
width: 19px;
height: 19px;
}

.statistics-grid {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 12px;
margin-bottom: 18px;
}

.stat-card {
min-width: 0;
padding: 18px;
border: 1px solid #edf0f5;
border-radius: 17px;
background: white;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.stat-header {
display: flex;
justify-content: space-between;
align-items: center;
gap: 8px;
font-size: 13px;
font-weight: 800;
}

.stat-header svg {
width: 27px;
height: 27px;
flex-shrink: 0;
}

.stat-card > strong {
display: block;
margin-top: 10px;
font-size: 34px;
font-weight: 800;
color: #142e52;
}

.stat-card small {
display: block;
margin-top: 5px;
color: #8b98a9;
font-size: 10px;
}

.blue-card .stat-header {
color: #0878cf;
}

.green-card .stat-header {
color: #159b53;
}

.red-card .stat-header {
color: #dc3545;
}

.orange-card .stat-header {
color: #e58b17;
}

.charts-grid {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 16px;
margin-bottom: 17px;
}

.report-card {
min-width: 0;
padding: 21px;
border: 1px solid #e8edf4;
border-radius: 19px;
background: white;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.card-heading {
display: flex;
align-items: flex-start;
justify-content: space-between;
gap: 10px;
margin-bottom: 22px;
}

.card-heading h3 {
margin: 0 0 6px;
color: #1c3455;
font-size: 16px;
}

.card-heading p {
margin: 0;
color: #8a97a8;
font-size: 11px;
}

.card-heading > svg {
width: 26px;
height: 26px;
color: #0878cf;
flex-shrink: 0;
}

.trip-chart-area {
min-height: 230px;
display: flex;
align-items: center;
justify-content: space-around;
gap: 20px;
flex-wrap: wrap;
}

.donut-chart {
width: 190px;
height: 190px;
display: grid;
place-items: center;
flex-shrink: 0;
border-radius: 50%;
}

.donut-center {
width: 125px;
height: 125px;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
border-radius: 50%;
background: white;
}

.donut-center strong {
color: #173456;
font-size: 29px;
}

.donut-center span {
color: #657991;
font-size: 12px;
}

.chart-legend {
min-width: 155px;
display: flex;
flex-direction: column;
gap: 17px;
}

.legend-item {
display: flex;
align-items: center;
gap: 9px;
color: #40546d;
font-size: 12px;
}

.legend-item strong {
margin-right: auto;
color: #172d4d;
}

.legend-color {
width: 11px;
height: 11px;
flex-shrink: 0;
border-radius: 50%;
}

.completed-color {
background: #159b53;
}

.delayed-color {
background: #f39a16;
}

.cancelled-color {
background: #e23b45;
}

.running-color {
background: #1685dc;
}

.empty-chart {
min-height: 235px;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
text-align: center;
padding: 15px;
}

.empty-chart-icon {
width: 57px;
height: 57px;
display: grid;
place-items: center;
margin-bottom: 13px;
border-radius: 50%;
background: #edf4fc;
color: #7b96b4;
}

.empty-chart-icon svg {
width: 27px;
height: 27px;
}

.empty-chart strong {
color: #415771;
font-size: 13px;
}

.empty-chart p {
max-width: 280px;
color: #98a3b1;
font-size: 11px;
line-height: 1.9;
}

.bus-status-grid {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 13px;
padding-top: 5px;
}

.bus-status-item {
min-height: 115px;
display: flex;
flex-direction: column;
justify-content: space-between;
padding: 15px;
border-radius: 14px;
}

.service-item {
background: #e9f8ee;
color: #15934b;
}

.maintenance-item {
background: #fff3e1;
color: #d98719;
}

.stopped-item {
background: #ffeded;
color: #d83b45;
}

.bus-status-heading {
display: flex;
align-items: center;
justify-content: space-between;
gap: 5px;
font-size: 13px;
font-weight: 800;
}

.bus-status-heading svg {
width: 25px;
height: 25px;
}

.bus-status-item > strong {
font-size: 32px;
}

.punctuality-card {
margin-bottom: 17px;
}

.punctuality-content {
display: flex;
align-items: center;
gap: 30px;
flex-wrap: wrap;
}

.rate-circle {
width: 145px;
height: 145px;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
flex-shrink: 0;
border: 10px solid #eaf0f7;
border-radius: 50%;
}

.rate-circle strong {
color: #0878cf;
font-size: 30px;
}

.rate-circle span {
color: #8795a7;
font-size: 11px;
}

.rate-details {
flex: 1;
min-width: 180px;
}

.rate-details p {
display: flex;
justify-content: space-between;
padding: 8px 0;
border-bottom: 1px solid #edf0f5;
color: #61748b;
font-size: 12px;
}

.rate-details strong {
color: #203b5b;
}

.rate-progress {
height: 10px;
overflow: hidden;
margin-top: 17px;
border-radius: 20px;
background: #edf2f8;
}

.rate-progress div {
height: 100%;
border-radius: 20px;
background: #159b53;
}

.empty-rate {
min-height: 100px;
display: flex;
align-items: center;
gap: 15px;
padding: 15px;
border-radius: 12px;
background: #f5f8fc;
}

.empty-rate > svg {
width: 30px;
height: 30px;
color: #8295ad;
flex-shrink: 0;
}

.empty-rate strong {
color: #40546d;
font-size: 13px;
}

.empty-rate p {
margin: 7px 0 0;
color: #8997a8;
font-size: 11px;
line-height: 1.8;
}

.additional-card {
margin-bottom: 17px;
}

.additional-grid {
display: grid;
grid-template-columns: repeat(3, minmax(0, 1fr));
gap: 12px;
}

.additional-item {
display: flex;
flex-direction: column;
gap: 10px;
padding: 16px;
border-radius: 12px;
background: #f5f8fc;
}

.additional-item svg {
width: 23px;
height: 23px;
color: #0878cf;
}

.additional-item span {
color: #52677f;
font-size: 12px;
}

.additional-item strong {
color: #203b5b;
font-size: 20px;
}

.page-footer {
display: flex;
justify-content: space-between;
gap: 10px;
padding: 10px 0;
color: #8997a8;
font-size: 10px;
flex-wrap: wrap;
}

@media (max-width: 1000px) {
.statistics-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
}

.charts-grid {
grid-template-columns: 1fr;
}
}

@media (max-width: 600px) {
.filters-panel {
align-items: stretch;
}

.date-range {
flex-direction: column;
align-items: stretch;
}

.date-input {
justify-content: space-between;
}

.date-input input {
max-width: 150px;
}

.export-button {
width: 100%;
}

.statistics-grid {
gap: 9px;
}

.stat-card {
padding: 12px;
}

.stat-header {
font-size: 11px;
}

.stat-header svg {
width: 21px;
height: 21px;
}

.stat-card > strong {
font-size: 27px;
}

.report-card {
padding: 15px;
}

.additional-grid {
grid-template-columns: 1fr;
}

.trip-chart-area {
flex-direction: column;
}
}
</style>

