<script setup>
import { ref, computed, watch } from 'vue'
import {
BusFront,
CalendarDays,
Clock,
XCircle,
Plus,
Search,
Pencil,
Trash2,
Eye,
X,
Save,
User,
Route,
Activity
} from 'lucide-vue-next'

import { routes } from '../data/transportData.js'

const trips = ref([])

const today = new Date().toISOString().slice(0, 10)
const selectedDate = ref(today)
const searchQuery = ref('')
const selectedRoute = ref('الكل')
const selectedStatus = ref('الكل')

const currentPage = ref(1)
const pageSize = 5

const showForm = ref(false)
const showDetails = ref(false)
const editingId = ref(null)
const selectedTrip = ref(null)

const form = ref({
tripNumber: '',
routeCode: '',
busNumber: '',
driverName: '',
scheduledTime: '',
actualTime: '',
status: 'لم تنطلق',
date: today
})

const totalTrips = computed(() =>
trips.value.filter(trip => trip.date === selectedDate.value).length
)

const runningTrips = computed(() =>
trips.value.filter(
trip => trip.date === selectedDate.value && trip.status === 'في الطريق'
).length
)

const delayedTrips = computed(() =>
trips.value.filter(
trip => trip.date === selectedDate.value && trip.status === 'متأخرة'
).length
)

const cancelledTrips = computed(() =>
trips.value.filter(
trip => trip.date === selectedDate.value && trip.status === 'ملغاة'
).length
)

const filteredTrips = computed(() => {
return trips.value.filter(trip => {
const search = searchQuery.value.trim().toLowerCase()

const matchesSearch = [
trip.tripNumber,
trip.busNumber,
trip.driverName,
trip.routeCode
].some(value =>
String(value || '').toLowerCase().includes(search)
)

const matchesDate = trip.date === selectedDate.value

const matchesRoute =
selectedRoute.value === 'الكل' ||
trip.routeCode === selectedRoute.value

const matchesStatus =
selectedStatus.value === 'الكل' ||
trip.status === selectedStatus.value

return matchesSearch && matchesDate && matchesRoute && matchesStatus
})
})

const totalPages = computed(() =>
Math.max(1, Math.ceil(filteredTrips.value.length / pageSize))
)

const paginatedTrips = computed(() => {
const start = (currentPage.value - 1) * pageSize
return filteredTrips.value.slice(start, start + pageSize)
})

watch([searchQuery, selectedDate, selectedRoute, selectedStatus], () => {
currentPage.value = 1
})

function resetForm() {
form.value = {
tripNumber: '',
routeCode: '',
busNumber: '',
driverName: '',
scheduledTime: '',
actualTime: '',
status: 'لم تنطلق',
date: selectedDate.value
}
}

function openAddForm() {
editingId.value = null
resetForm()
showForm.value = true
}

function openEditForm(trip) {
editingId.value = trip.id
form.value = { ...trip }
showForm.value = true
}

function saveTrip() {
if (
!form.value.tripNumber.trim() ||
!form.value.routeCode ||
!form.value.driverName.trim() ||
!form.value.scheduledTime ||
!form.value.date
) {
alert('يرجى ملء المعلومات الأساسية للرحلة')
return
}

const duplicate = trips.value.some(trip =>
trip.tripNumber.trim().toLowerCase() ===
form.value.tripNumber.trim().toLowerCase() &&
trip.id !== editingId.value
)

if (duplicate) {
alert('رقم الرحلة مسجل مسبقاً')
return
}

const tripData = {
...form.value,
tripNumber: form.value.tripNumber.trim(),
driverName: form.value.driverName.trim(),
busNumber: form.value.busNumber.trim(),
id: editingId.value ?? Date.now()
}

if (editingId.value !== null) {
const index = trips.value.findIndex(
trip => trip.id === editingId.value
)

if (index !== -1) {
trips.value[index] = tripData
}
} else {
trips.value.push(tripData)
}

selectedDate.value = tripData.date
showForm.value = false
resetForm()
}

function deleteTrip(id) {
if (!confirm('هل أنت متأكد من حذف هذه الرحلة؟')) return

trips.value = trips.value.filter(trip => trip.id !== id)

if (currentPage.value > totalPages.value) {
currentPage.value = totalPages.value
}
}

function openDetails(trip) {
selectedTrip.value = trip
showDetails.value = true
}

function getRouteName(code) {
const route = routes.find(item => item.code === code)
return route?.name || code
}

function statusClass(status) {
const classes = {
'مكتملة': 'completed',
'في الطريق': 'running',
'متأخرة': 'delayed',
'لم تنطلق': 'pending',
'ملغاة': 'cancelled'
}

return classes[status] || 'pending'
}

function nextPage() {
if (currentPage.value < totalPages.value) {
currentPage.value++
}
}

function previousPage() {
if (currentPage.value > 1) {
currentPage.value--
}
}
</script>

<template>
<section class="trips-page" dir="rtl">

<!-- بطاقات الإحصائيات -->
<div class="statistics-grid">

<article class="stat-card blue-card">
<div class="stat-icon blue">
<BusFront />
</div>
<div class="stat-info">
<span>إجمالي الرحلات</span>
<strong>{{ totalTrips }}</strong>
</div>
</article>

<article class="stat-card green-card">
<div class="stat-icon green">
<BusFront />
</div>
<div class="stat-info">
<span>رحلات جارية</span>
<strong>{{ runningTrips }}</strong>
</div>
</article>

<article class="stat-card orange-card">
<div class="stat-icon orange">
<Clock />
</div>
<div class="stat-info">
<span>رحلات متأخرة</span>
<strong>{{ delayedTrips }}</strong>
</div>
</article>

<article class="stat-card red-card">
<div class="stat-icon red">
<XCircle />
</div>
<div class="stat-info">
<span>رحلات ملغاة</span>
<strong>{{ cancelledTrips }}</strong>
</div>
</article>

</div>

<!-- أدوات البحث والتصفية -->
<div class="trips-panel">

<div class="toolbar">

<button class="add-button" @click="openAddForm">
<Plus />
إضافة رحلة جديدة
</button>

<div class="date-filter">
<CalendarDays />
<input v-model="selectedDate" type="date" />
</div>

<select v-model="selectedRoute">
<option value="الكل">كل الخطوط</option>
<option
v-for="route in routes"
:key="route.code"
:value="route.code"
>
{{ route.name }}
</option>
</select>

<select v-model="selectedStatus">
<option value="الكل">كل الحالات</option>
<option value="مكتملة">مكتملة</option>
<option value="في الطريق">في الطريق</option>
<option value="متأخرة">متأخرة</option>
<option value="لم تنطلق">لم تنطلق</option>
<option value="ملغاة">ملغاة</option>
</select>

<div class="search-field">
<Search />
<input
v-model="searchQuery"
placeholder="بحث عن رحلة (رقم الرحلة، الخط...)"
/>
</div>

</div>

<!-- جدول الرحلات -->
<div class="table-container">
<table class="trips-table">
<thead>
<tr>
<th>رقم الرحلة</th>
<th>خط النقل</th>
<th>الحافلة</th>
<th>السائق</th>
<th>موعد الانطلاق المبرمج</th>
<th>موعد الانطلاق الفعلي</th>
<th>الحالة</th>
<th>إجراءات</th>
</tr>
</thead>

<tbody>
<tr v-for="trip in paginatedTrips" :key="trip.id">

<td class="trip-number">{{ trip.tripNumber }}</td>

<td>{{ getRouteName(trip.routeCode) }}</td>

<td>{{ trip.busNumber || '—' }}</td>

<td>{{ trip.driverName }}</td>

<td class="time-cell">{{ trip.scheduledTime }}</td>

<td class="time-cell">
{{ trip.actualTime || '—' }}
</td>

<td>
<span
class="status-badge"
:class="statusClass(trip.status)"
>
{{ trip.status }}
</span>
</td>

<td>
<div class="actions">
<button
class="action view"
title="عرض التفاصيل"
@click="openDetails(trip)"
>
<Eye />
</button>

<button
class="action edit"
title="تعديل"
@click="openEditForm(trip)"
>
<Pencil />
</button>

<button
class="action delete"
title="حذف"
@click="deleteTrip(trip.id)"
>
<Trash2 />
</button>
</div>
</td>

</tr>

<tr v-if="paginatedTrips.length === 0">
<td colspan="8" class="empty-state">
<div class="empty-icon">
<CalendarDays />
</div>

<strong>لا توجد رحلات مسجلة لهذا التاريخ</strong>
<p>يمكنك إضافة رحلة جديدة باستعمال الزر أعلاه.</p>
</td>
</tr>

</tbody>
</table>
</div>

<!-- ترقيم الصفحات -->
<div class="pagination">

<span class="results-count">
عرض {{ filteredTrips.length === 0 ? 0 : (currentPage - 1) * pageSize + 1 }}
إلى {{ Math.min(currentPage * pageSize, filteredTrips.length) }}
من {{ filteredTrips.length }} رحلة
</span>

<div class="pagination-buttons">
<button
:disabled="currentPage === 1"
@click="previousPage"
>
السابق
</button>

<button
v-for="page in totalPages"
:key="page"
:class="{ active: currentPage === page }"
@click="currentPage = page"
>
{{ page }}
</button>

<button
:disabled="currentPage === totalPages"
@click="nextPage"
>
التالي
</button>
</div>

</div>

</div>

<!-- نافذة إضافة وتعديل رحلة -->
<div
v-if="showForm"
class="modal-overlay"
@click.self="showForm = false"
>
<div class="trip-modal">

<div class="modal-header">
<div>
<h2>{{ editingId ? 'تعديل الرحلة' : 'إضافة رحلة جديدة' }}</h2>
<p>أدخل معلومات الرحلة ومواعيدها</p>
</div>

<button class="close-button" @click="showForm = false">
<X />
</button>
</div>

<div class="form-grid">

<label>
رقم الرحلة *
<input
v-model="form.tripNumber"
placeholder="مثال: R-001"
/>
</label>

<label>
تاريخ الرحلة *
<input v-model="form.date" type="date" />
</label>

<label>
خط النقل *
<select v-model="form.routeCode">
<option value="" disabled>اختر الخط</option>
<option
v-for="route in routes"
:key="route.code"
:value="route.code"
>
{{ route.name }}
</option>
</select>
</label>

<label>
رقم الحافلة
<input
v-model="form.busNumber"
placeholder="رقم الحافلة"
/>
</label>

<label>
اسم السائق *
<input
v-model="form.driverName"
placeholder="اسم السائق"
/>
</label>

<label>
موعد الانطلاق المبرمج *
<input v-model="form.scheduledTime" type="time" />
</label>

<label>
موعد الانطلاق الفعلي
<input v-model="form.actualTime" type="time" />
</label>

<label>
حالة الرحلة
<select v-model="form.status">
<option>لم تنطلق</option>
<option>في الطريق</option>
<option>مكتملة</option>
<option>متأخرة</option>
<option>ملغاة</option>
</select>
</label>

</div>

<div class="modal-footer">
<button class="cancel-button" @click="showForm = false">
إلغاء
</button>

<button class="save-button" @click="saveTrip">
<Save />
حفظ الرحلة
</button>
</div>

</div>
</div>

<!-- نافذة تفاصيل الرحلة -->
<div
v-if="showDetails && selectedTrip"
class="modal-overlay"
@click.self="showDetails = false"
>
<div class="trip-modal">

<div class="modal-header">
<div>
<h2>تفاصيل الرحلة</h2>
<p>معلومات الرحلة المسجلة</p>
</div>

<button class="close-button" @click="showDetails = false">
<X />
</button>
</div>

<div class="details-list">
<p><strong>رقم الرحلة:</strong> {{ selectedTrip.tripNumber }}</p>
<p><strong>التاريخ:</strong> {{ selectedTrip.date }}</p>
<p><strong>خط النقل:</strong> {{ getRouteName(selectedTrip.routeCode) }}</p>
<p><strong>الحافلة:</strong> {{ selectedTrip.busNumber || 'غير محددة' }}</p>
<p><strong>السائق:</strong> {{ selectedTrip.driverName }}</p>
<p><strong>موعد الانطلاق المبرمج:</strong> {{ selectedTrip.scheduledTime }}</p>
<p><strong>موعد الانطلاق الفعلي:</strong> {{ selectedTrip.actualTime || 'لم يسجل' }}</p>
<p><strong>الحالة:</strong> {{ selectedTrip.status }}</p>
</div>

<button
class="save-button details-close"
@click="showDetails = false"
>
إغلاق
</button>

</div>
</div>

</section>
</template>

<style scoped>
.trips-page {
width: 100%;
color: #172d4d;
}

.statistics-grid {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 12px;
margin-bottom: 20px;
}

.stat-card {
min-height: 110px;
padding: 15px;
display: flex;
align-items: center;
gap: 13px;
border: 1px solid #edf0f5;
border-radius: 17px;
background: white;
box-shadow: 0 4px 13px rgba(31, 56, 85, 0.06);
}

.stat-icon {
width: 48px;
height: 48px;
display: grid;
place-items: center;
border-radius: 50%;
flex-shrink: 0;
}

.stat-icon svg {
width: 25px;
height: 25px;
}

.stat-icon.blue {
color: #0878cf;
background: #e8f2ff;
}

.stat-icon.green {
color: #17964f;
background: #e8f8ed;
}

.stat-icon.orange {
color: #e58a19;
background: #fff3df;
}

.stat-icon.red {
color: #dc3636;
background: #ffeded;
}

.stat-info {
display: flex;
flex-direction: column;
gap: 7px;
}

.stat-info span {
color: #435872;
font-size: 14px;
font-weight: 700;
}

.stat-info strong {
color: #152d50;
font-size: 31px;
font-weight: 800;
}

.trips-panel {
padding: 20px;
border: 1px solid #e8edf4;
border-radius: 19px;
background: white;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.toolbar {
display: flex;
align-items: center;
gap: 10px;
margin-bottom: 22px;
flex-wrap: wrap;
}

.add-button {
min-height: 49px;
display: flex;
align-items: center;
justify-content: center;
gap: 8px;
padding: 0 17px;
border: none;
border-radius: 11px;
background: #0878cf;
color: white;
font-family: inherit;
font-size: 13px;
font-weight: 700;
cursor: pointer;
}

.add-button:hover,
.save-button:hover {
background: #0565b1;
}

.add-button svg {
width: 20px;
height: 20px;
}

.date-filter {
min-height: 47px;
display: flex;
align-items: center;
gap: 9px;
padding: 0 12px;
border: 1px solid #e0e7ef;
border-radius: 11px;
}

.date-filter svg {
width: 19px;
color: #526a86;
}

.date-filter input {
width: 135px;
border: none;
outline: none;
color: #344b65;
font-family: inherit;
font-size: 12px;
}

.toolbar select {
min-height: 47px;
min-width: 130px;
padding: 0 12px;
border: 1px solid #e0e7ef;
border-radius: 11px;
background: white;
color: #344b65;
font-family: inherit;
font-size: 12px;
}

.search-field {
min-height: 47px;
flex: 1;
min-width: 190px;
display: flex;
align-items: center;
gap: 9px;
padding: 0 12px;
border: 1px solid #e0e7ef;
border-radius: 11px;
}

.search-field svg {
width: 19px;
color: #657991;
}

.search-field input {
width: 100%;
min-width: 0;
border: none;
outline: none;
font-family: inherit;
font-size: 12px;
}

.table-container {
width: 100%;
overflow-x: auto;
}

.trips-table {
width: 100%;
border-collapse: collapse;
text-align: right;
white-space: nowrap;
}

.trips-table thead {
background: #edf2f8;
}

.trips-table th {
padding: 15px 12px;
color: #293f5b;
font-size: 12px;
font-weight: 800;
}

.trips-table td {
padding: 15px 12px;
border-bottom: 1px solid #edf0f5;
color: #263b55;
font-size: 12px;
}

.trip-number {
font-weight: 800;
direction: ltr;
text-align: right;
}

.time-cell {
direction: ltr;
font-weight: 700;
}

.status-badge {
display: inline-flex;
justify-content: center;
align-items: center;
min-width: 85px;
padding: 7px 12px;
border-radius: 22px;
font-size: 11px;
font-weight: 800;
}

.status-badge.completed {
background: #e5f7e9;
color: #168747;
}

.status-badge.running {
background: #e8f2ff;
color: #0878cf;
}

.status-badge.delayed {
background: #fff2df;
color: #d27a12;
}

.status-badge.pending {
background: #edf1f6;
color: #63758c;
}

.status-badge.cancelled {
background: #ffebed;
color: #d72e3b;
}

.actions {
display: flex;
gap: 6px;
}

.action {
width: 32px;
height: 32px;
display: grid;
place-items: center;
border: none;
border-radius: 8px;
cursor: pointer;
}

.action svg {
width: 17px;
height: 17px;
}

.action.view,
.action.edit {
color: #0878cf;
background: #eaf3ff;
}

.action.delete {
color: #d93636;
background: #ffeded;
}

.empty-state {
height: 210px;
text-align: center;
color: #7b8ba0;
}

.empty-icon {
width: 55px;
height: 55px;
margin: 0 auto 12px;
display: grid;
place-items: center;
border-radius: 50%;
background: #edf4fb;
color: #7e9bb9;
}

.empty-icon svg {
width: 27px;
height: 27px;
}

.empty-state strong,
.empty-state p {
display: block;
margin: 7px 0;
}

.empty-state strong {
color: #465d77;
font-size: 14px;
}

.empty-state p {
color: #8997a9;
font-size: 12px;
}

.pagination {
display: flex;
justify-content: space-between;
align-items: center;
gap: 12px;
margin-top: 20px;
flex-wrap: wrap;
}

.results-count {
color: #64768c;
font-size: 12px;
}

.pagination-buttons {
display: flex;
align-items: center;
gap: 6px;
}

.pagination-buttons button {
min-width: 35px;
height: 35px;
padding: 0 10px;
border: 1px solid #e3eaf2;
border-radius: 8px;
background: white;
color: #405773;
font-family: inherit;
cursor: pointer;
}

.pagination-buttons button.active {
border-color: #0878cf;
background: #0878cf;
color: white;
}

.pagination-buttons button:disabled {
opacity: 0.4;
cursor: not-allowed;
}

.modal-overlay {
position: fixed;
inset: 0;
z-index: 1000;
display: grid;
place-items: center;
padding: 20px;
background: rgba(16, 35, 58, 0.5);
}

.trip-modal {
width: min(100%, 650px);
max-height: 90vh;
overflow-y: auto;
padding: 25px;
border-radius: 19px;
background: white;
box-shadow: 0 18px 55px rgba(0, 0, 0, 0.17);
}

.modal-header {
display: flex;
justify-content: space-between;
align-items: flex-start;
margin-bottom: 25px;
}

.modal-header h2 {
margin: 0 0 8px;
color: #263b55;
font-size: 20px;
}

.modal-header p {
margin: 0;
color: #8492a4;
font-size: 12px;
}

.close-button {
width: 35px;
height: 35px;
display: grid;
place-items: center;
border: none;
border-radius: 9px;
background: #f0f3f7;
color: #64768c;
cursor: pointer;
}

.form-grid {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 17px;
}

.form-grid label {
display: flex;
flex-direction: column;
gap: 9px;
color: #52667e;
font-size: 13px;
font-weight: 700;
}

.form-grid input,
.form-grid select {
width: 100%;
box-sizing: border-box;
padding: 13px;
border: 1px solid #dce5ef;
border-radius: 10px;
outline: none;
background: white;
color: #344b65;
font-family: inherit;
font-size: 13px;
}

.form-grid input:focus,
.form-grid select:focus {
border-color: #0878cf;
box-shadow: 0 0 0 3px rgba(8, 120, 207, 0.08);
}

.modal-footer {
display: flex;
justify-content: flex-end;
gap: 10px;
margin-top: 27px;
}

.cancel-button {
padding: 12px 19px;
border: 1px solid #dce5ef;
border-radius: 10px;
background: white;
color: #586b81;
font-family: inherit;
font-weight: 700;
cursor: pointer;
}

.save-button {
display: flex;
justify-content: center;
align-items: center;
gap: 9px;
padding: 12px 19px;
border: none;
border-radius: 10px;
background: #0878cf;
color: white;
font-family: inherit;
font-weight: 700;
cursor: pointer;
}

.save-button svg {
width: 17px;
height: 17px;
}

.details-list {
display: grid;
gap: 8px;
padding: 10px 0 20px;
}

.details-list p {
margin: 0;
padding: 12px;
border-radius: 9px;
background: #f5f8fc;
color: #40546d;
font-size: 13px;
}

.details-close {
width: 100%;
}

@media (max-width: 1100px) {
.statistics-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
}

.toolbar {
align-items: stretch;
}
}

@media (max-width: 650px) {
.statistics-grid {
grid-template-columns: 1fr 1fr;
gap: 9px;
}

.stat-card {
padding: 11px;
min-height: 90px;
gap: 8px;
}

.stat-info span {
font-size: 11px;
}

.stat-info strong {
font-size: 23px;
}

.trips-panel {
padding: 13px;
}

.toolbar {
flex-direction: column;
}

.toolbar > * {
width: 100%;
box-sizing: border-box;
}

.date-filter input {
flex: 1;
}

.form-grid {
grid-template-columns: 1fr;
}

.pagination {
flex-direction: column;
align-items: flex-start;
}
}
:global(.app-layout.dark-mode .trips-page .trips-table thead th) {
background: #ffffff !important;
color: #173e68 !important;
}
:global(.app-layout.dark-mode .trips-page .stat-card .stat-info span),
:global(.app-layout.dark-mode .trips-page .stat-card .stat-info strong) {
color: #ffffff !important;
}


</style>

