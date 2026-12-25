<script setup>
import { ref, computed } from 'vue'
import {
BusFront,
Route,
MapPin,
Clock,
Search,
Plus,
Eye,
Pencil,
Trash2,
X,
Save,
Users
} from 'lucide-vue-next'

import { routes, stops, serviceHours } from '../data/transportData.js'

const buses = ref([])

const searchQuery = ref('')
const selectedRoute = ref('الكل')
const selectedStatus = ref('الكل')

const showForm = ref(false)
const showDetails = ref(false)
const editingId = ref(null)
const selectedBus = ref(null)

const form = ref({
number: '',
plateNumber: '',
capacity: '',
routeCode: '',
driverName: '',
status: 'متاحة'
})

const totalAssignedBuses = computed(() =>
routes.reduce((sum, route) => sum + route.busesAssigned, 0)
)

const totalRoutes = computed(() => routes.length)
const totalStops = computed(() => stops.length)

const filteredBuses = computed(() => {
return buses.value.filter(bus => {
const search = searchQuery.value.trim().toLowerCase()

const matchesSearch = [
bus.number,
bus.plateNumber,
bus.driverName,
bus.routeCode
].some(value => String(value).toLowerCase().includes(search))

const matchesRoute =
selectedRoute.value === 'الكل' ||
bus.routeCode === selectedRoute.value

const matchesStatus =
selectedStatus.value === 'الكل' ||
bus.status === selectedStatus.value

return matchesSearch && matchesRoute && matchesStatus
})
})

function resetForm() {
form.value = {
number: '',
plateNumber: '',
capacity: '',
routeCode: '',
driverName: '',
status: 'متاحة'
}
}

function openAddForm() {
editingId.value = null
resetForm()
showForm.value = true
}

function openEditForm(bus) {
editingId.value = bus.id
form.value = { ...bus }
showForm.value = true
}

function saveBus() {
if (
!form.value.number.trim() ||
!form.value.plateNumber.trim() ||
!form.value.capacity ||
!form.value.routeCode
) {
alert('يرجى إدخال رقم الحافلة واللوحة والسعة والخط')
return
}

const duplicate = buses.value.some(bus =>
bus.plateNumber.trim().toLowerCase() ===
form.value.plateNumber.trim().toLowerCase() &&
bus.id !== editingId.value
)

if (duplicate) {
alert('رقم لوحة الترقيم مسجل مسبقاً')
return
}

const selectedRouteInfo = routes.find(
route => route.code === form.value.routeCode
)

if (!selectedRouteInfo) {
alert('يرجى اختيار خط صحيح')
return
}

const busData = {
...form.value,
number: form.value.number.trim(),
plateNumber: form.value.plateNumber.trim(),
capacity: Number(form.value.capacity),
driverName: form.value.driverName.trim(),
id: editingId.value ?? Date.now()
}

if (editingId.value !== null) {
const index = buses.value.findIndex(
bus => bus.id === editingId.value
)

if (index !== -1) {
buses.value[index] = busData
}
} else {
buses.value.push(busData)
}

showForm.value = false
resetForm()
}

function deleteBus(id) {
if (!confirm('هل أنت متأكد من حذف هذه الحافلة؟')) return

buses.value = buses.value.filter(bus => bus.id !== id)
}

function openDetails(bus) {
selectedBus.value = bus
showDetails.value = true
}

function getRouteName(code) {
return routes.find(route => route.code === code)?.name || code
}
</script>

<template>
<section class="buses-page" dir="rtl">

<!-- بطاقات المعلومات -->
<div class="statistics-grid">

<article class="stat-card total-card">
<div class="stat-icon">
<BusFront />
</div>
<div class="stat-info">
<span>الحافلات المخصصة</span>
<strong>{{ totalAssignedBuses }}</strong>
<small>حسب توزيع الحافلات على الخطوط</small>
</div>
</article>

<article class="stat-card routes-card">
<div class="stat-icon">
<Route />
</div>
<div class="stat-info">
<span>الخطوط المعتمدة</span>
<strong>{{ totalRoutes }}</strong>
<small>خطاً للنقل الجامعي</small>
</div>
</article>

<article class="stat-card stops-card">
<div class="stat-icon">
<MapPin />
</div>
<div class="stat-info">
<span>نقاط التوقف</span>
<strong>{{ totalStops }}</strong>
<small>نقطة توقف مسجلة</small>
</div>
</article>

<article class="stat-card hours-card">
<div class="stat-icon">
<Clock />
</div>
<div class="stat-info">
<span>ساعات الخدمة</span>
<strong class="hours-value">
{{ serviceHours.start }} – {{ serviceHours.end }}
</strong>
<small>التوقيت المعتمد للخدمة</small>
</div>
</article>

</div>

<!-- قائمة الحافلات -->
<div class="buses-panel">

<div class="panel-header">
<div>
<h2>قائمة الحافلات</h2>
<p>إدارة بيانات الحافلات وتوزيعها على الخطوط</p>
</div>

<button class="add-button" @click="openAddForm">
<Plus />
إضافة حافلة جديدة
</button>
</div>

<div class="filters-row">

<div class="search-field">
<Search />
<input
v-model="searchQuery"
type="text"
placeholder="ابحث برقم الحافلة أو اللوحة أو السائق..."
/>
</div>

<select v-model="selectedRoute">
<option value="الكل">جميع الخطوط</option>
<option
v-for="route in routes"
:key="route.code"
:value="route.code"
>
{{ route.code }} - {{ route.name }}
</option>
</select>

<select v-model="selectedStatus">
<option value="الكل">جميع الحالات</option>
<option value="متاحة">متاحة</option>
<option value="في الخدمة">في الخدمة</option>
<option value="خارج الخدمة">خارج الخدمة</option>
<option value="في الصيانة">في الصيانة</option>
</select>

</div>

<div class="table-container">
<table class="buses-table">
<thead>
<tr>
<th>رقم الحافلة</th>
<th>لوحة الترقيم</th>
<th>السعة</th>
<th>الخط المخصص</th>
<th>السائق</th>
<th>الحالة</th>
<th>الإجراءات</th>
</tr>
</thead>

<tbody>
<tr
v-for="bus in filteredBuses"
:key="bus.id"
>
<td>{{ bus.number }}</td>
<td>{{ bus.plateNumber }}</td>
<td>{{ bus.capacity }} مقعد</td>
<td>{{ getRouteName(bus.routeCode) }}</td>
<td>{{ bus.driverName || 'غير محدد' }}</td>
<td>
<span
class="status-badge"
:class="{
available: bus.status === 'متاحة',
active: bus.status === 'في الخدمة',
offline: bus.status === 'خارج الخدمة',
maintenance: bus.status === 'في الصيانة'
}"
>
{{ bus.status }}
</span>
</td>
<td>
<div class="actions">
<button
class="action view"
title="عرض"
@click="openDetails(bus)"
>
<Eye />
</button>

<button
class="action edit"
title="تعديل"
@click="openEditForm(bus)"
>
<Pencil />
</button>

<button
class="action delete"
title="حذف"
@click="deleteBus(bus.id)"
>
<Trash2 />
</button>
</div>
</td>
</tr>

<tr v-if="filteredBuses.length === 0">
<td colspan="7" class="empty-state">
<div class="empty-icon">
<BusFront />
</div>

<strong>
{{ buses.length === 0
? 'لا توجد حافلات مسجلة حالياً'
: 'لا توجد نتائج مطابقة للبحث' }}
</strong>

<p>
{{ buses.length === 0
? 'يمكنك إضافة حافلة جديدة للبدء في إنشاء القائمة.'
: 'جرّب تغيير كلمات البحث أو خيارات التصفية.' }}
</p>
</td>
</tr>
</tbody>
</table>
</div>

<div class="table-footer">
عدد الحافلات المسجلة: {{ buses.length }}
</div>

</div>

<!-- نافذة إضافة وتعديل حافلة -->
<div
v-if="showForm"
class="modal-overlay"
@click.self="showForm = false"
>
<div class="bus-modal">

<div class="modal-header">
<div>
<h2>{{ editingId ? 'تعديل بيانات الحافلة' : 'إضافة حافلة جديدة' }}</h2>
<p>أدخل المعلومات الخاصة بالحافلة</p>
</div>

<button class="close-button" @click="showForm = false">
<X />
</button>
</div>

<div class="form-grid">

<label>
رقم الحافلة *
<input v-model="form.number" placeholder="مثال: BUS-01" />
</label>

<label>
لوحة الترقيم *
<input v-model="form.plateNumber" placeholder="أدخل رقم اللوحة" />
</label>

<label>
سعة الحافلة *
<input
v-model="form.capacity"
type="number"
min="1"
placeholder="عدد المقاعد"
/>
</label>

<label>
الخط المخصص *
<select v-model="form.routeCode">
<option value="" disabled>اختر الخط</option>
<option
v-for="route in routes"
:key="route.code"
:value="route.code"
>
{{ route.code }} - {{ route.name }}
</option>
</select>
</label>

<label>
اسم السائق
<input v-model="form.driverName" placeholder="اسم السائق (اختياري)" />
</label>

<label>
حالة الحافلة
<select v-model="form.status">
<option>متاحة</option>
<option>في الخدمة</option>
<option>خارج الخدمة</option>
<option>في الصيانة</option>
</select>
</label>

</div>

<div class="modal-footer">
<button class="cancel-button" @click="showForm = false">
إلغاء
</button>

<button class="save-button" @click="saveBus">
<Save />
حفظ الحافلة
</button>
</div>

</div>
</div>

<!-- نافذة تفاصيل الحافلة -->
<div
v-if="showDetails && selectedBus"
class="modal-overlay"
@click.self="showDetails = false"
>
<div class="bus-modal details-modal">

<div class="modal-header">
<div>
<h2>تفاصيل الحافلة</h2>
<p>معلومات الحافلة المسجلة</p>
</div>

<button class="close-button" @click="showDetails = false">
<X />
</button>
</div>

<div class="details-list">
<p><strong>رقم الحافلة:</strong> {{ selectedBus.number }}</p>
<p><strong>لوحة الترقيم:</strong> {{ selectedBus.plateNumber }}</p>
<p><strong>السعة:</strong> {{ selectedBus.capacity }} مقعد</p>
<p><strong>الخط:</strong> {{ getRouteName(selectedBus.routeCode) }}</p>
<p><strong>السائق:</strong> {{ selectedBus.driverName || 'غير محدد' }}</p>
<p><strong>الحالة:</strong> {{ selectedBus.status }}</p>
</div>

<button class="save-button details-close" @click="showDetails = false">
إغلاق
</button>

</div>
</div>

</section>
</template>

<style scoped>
.buses-page {
width: 100%;
color: #263b55;
}

.statistics-grid {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 12px;
margin-bottom: 20px;
}

.stat-card {
min-width: 0;
min-height: 105px;
padding: 15px 16px;
display: flex;
align-items: center;
gap: 13px;
background: #fff;
border: 1px solid #e6ecf3;
border-radius: 17px;
box-shadow: 0 4px 13px rgba(31, 56, 85, 0.06);
}

.stat-icon {
width: 47px;
height: 47px;
flex-shrink: 0;
display: grid;
place-items: center;
border-radius: 50%;
}

.stat-icon svg {
width: 23px;
height: 23px;
}

.stat-info {
min-width: 0;
display: flex;
flex-direction: column;
gap: 5px;
}

.stat-info span {
color: #53657b;
font-size: 13px;
font-weight: 700;
}

.stat-info strong {
color: #263b55;
font-size: 25px;
font-weight: 800;
}

.stat-info small {
color: #8492a4;
font-size: 10px;
}

.total-card .stat-icon {
background: #e7f0ff;
color: #2476d2;
}

.routes-card .stat-icon {
background: #e8f7ed;
color: #199653;
}

.stops-card .stat-icon {
background: #fff2df;
color: #e38b25;
}

.hours-card .stat-icon {
background: #eeeaff;
color: #7356c8;
}

.stat-info .hours-value {
font-size: 17px;
direction: ltr;
}

.buses-panel {
padding: 21px;
background: #fff;
border: 1px solid #e6ecf3;
border-radius: 19px;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.panel-header {
display: flex;
justify-content: space-between;
align-items: center;
gap: 15px;
margin-bottom: 22px;
}

.panel-header h2 {
margin: 0 0 7px;
font-size: 20px;
color: #263b55;
}

.panel-header p {
margin: 0;
color: #8290a3;
font-size: 13px;
}

.add-button,
.save-button {
display: flex;
justify-content: center;
align-items: center;
gap: 9px;
padding: 12px 18px;
border: none;
border-radius: 11px;
background: #0878cf;
color: white;
font-family: inherit;
font-weight: 700;
font-size: 13px;
cursor: pointer;
transition: 0.2s;
}

.add-button:hover,
.save-button:hover {
background: #0565b1;
}

.add-button svg,
.save-button svg {
width: 18px;
height: 18px;
}

.filters-row {
display: flex;
gap: 12px;
margin-bottom: 19px;
flex-wrap: wrap;
}

.search-field {
flex: 1;
min-width: 230px;
display: flex;
align-items: center;
gap: 10px;
padding: 0 13px;
border: 1px solid #dfe6ef;
border-radius: 11px;
}

.search-field svg {
width: 19px;
color: #8291a4;
}

.search-field input {
flex: 1;
min-width: 0;
padding: 13px 0;
border: none;
outline: none;
font-family: inherit;
font-size: 13px;
}

.filters-row select {
min-width: 155px;
padding: 12px;
border: 1px solid #dfe6ef;
border-radius: 11px;
background: white;
color: #40546d;
font-family: inherit;
font-size: 13px;
}

.table-container {
width: 100%;
overflow-x: auto;
}

.buses-table {
width: 100%;
border-collapse: collapse;
text-align: right;
white-space: nowrap;
}

/* الوضع العادي */
.buses-page .buses-table thead,
.buses-page .buses-table thead tr,
.buses-page .buses-table thead th {
background: #edf2f8 !important;
}

.buses-page .buses-table th {
padding: 15px 12px;
color: #344d69 !important;
font-size: 12px;
font-weight: 800;
}

/* الوضع الداكن */
:global(.app-layout.dark-mode) .buses-page .buses-table thead,
:global(.app-layout.dark-mode) .buses-page .buses-table thead tr,
:global(.app-layout.dark-mode) .buses-page .buses-table thead th {
background: #174c75 !important;
}

:global(.app-layout.dark-mode) .buses-page .buses-table th {
color: #ffffff !important;
}


.buses-table td {
padding: 14px 12px;
border-bottom: 1px solid #edf0f5;
font-size: 12px;
}

.status-badge {
display: inline-block;
padding: 6px 12px;
border-radius: 20px;
font-size: 11px;
font-weight: 700;
}

.status-badge.available {
background: #e8f7ed;
color: #18894b;
}

.status-badge.active {
background: #e8f0ff;
color: #2769bf;
}

.status-badge.offline {
background: #fdeaea;
color: #c83737;
}

.status-badge.maintenance {
background: #fff2df;
color: #cf7c18;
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
width: 16px;
height: 16px;
}

.action.view,
.action.edit {
background: #eaf2ff;
color: #2476d2;
}

.action.delete {
background: #fdeaea;
color: #cf3636;
}

.empty-state {
height: 200px;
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

.table-footer {
padding-top: 16px;
color: #8190a2;
font-size: 12px;
}

.modal-overlay {
position: fixed;
inset: 0;
z-index: 1000;
display: grid;
place-items: center;
padding: 20px;
background: rgba(16, 35, 58, 0.48);
}

.bus-modal {
width: min(100%, 590px);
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
font-size: 13px;
}

.details-close {
width: 100%;
}

@media (max-width: 1050px) {
.statistics-grid {
grid-template-columns: repeat(2, minmax(0, 1fr));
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

.stat-info small {
font-size: 9px;
}

.stat-info strong {
font-size: 21px;
}

.panel-header {
align-items: flex-start;
flex-direction: column;
}

.filters-row {
flex-direction: column;
}

.search-field {
min-width: 0;
}

.form-grid {
grid-template-columns: 1fr;
}
}
  /* تحسين وضوح جدول الحافلات */
.buses-page .buses-panel {
background: #ffffff !important;
color: #173e68 !important;
}

/* الشريط الأزرق لعناوين الجدول */
.buses-page .buses-table thead th {
background: #edf2f8 !important;
color: #344d69 !important;
opacity: 1 !important;
font-weight: 700 !important;
}

/* الكتابة داخل الجدول */
.buses-page .buses-table tbody td {
color: #173e68 !important;
opacity: 1 !important;
background: #ffffff !important;
border-bottom: 1px solid #dce7f1 !important;
}

/* النصوص الثانوية داخل البطاقة */
.buses-page .buses-panel p,
.buses-page .buses-panel label,
.buses-page .buses-panel span {
color: #53677f;
}
 
:global(.app-layout.dark-mode .buses-page .statistics-grid .stat-card .stat-info span) {
color: #ffffff !important;
opacity: 1 !important;
}

:global(.app-layout.dark-mode .buses-page .statistics-grid .stat-card .stat-info strong) {
color: #ffffff !important;
opacity: 1 !important;
}

:global(.app-layout.dark-mode .buses-page .statistics-grid .stat-card .stat-info small) {
color: #ffffff !important;
opacity: 1 !important;
}
</style>

