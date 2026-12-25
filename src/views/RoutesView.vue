<script setup>
import { ref, computed } from 'vue'
import {
BusFront,
MapPin,
Plus,
Search,
Pencil,
Trash2,
Eye,
X,
Save,
List,
Route as RouteIcon,
Map,
Navigation,
Layers
} from 'lucide-vue-next'

import { routes, stops } from '../data/transportData.js'

const routeList = ref(routes.map((route, index) => ({
...route,
localId: route.code || index + 1
})))

const stopList = ref(stops.map(stop => ({ ...stop })))

const activeTab = ref('routes')
const searchQuery = ref('')
const selectedStatus = ref('الكل')
const selectedRoute = ref('الكل')

const showForm = ref(false)
const showDetails = ref(false)
const editingId = ref(null)
const selectedItem = ref(null)

const form = ref({})
const formType = ref('route')

const totalRouteStops = computed(() =>
routeList.value.reduce(
(total, route) => total + (route.stops?.length || 0),
0
)
)

const activeRoutes = computed(() =>
routeList.value.filter(route => route.status !== 'غير نشط').length
)

const filteredRoutes = computed(() => {
const search = searchQuery.value.trim().toLowerCase()

return routeList.value.filter(route => {
const matchesSearch =
String(route.code || '').toLowerCase().includes(search) ||
String(route.name || '').toLowerCase().includes(search)

const matchesStatus =
selectedStatus.value === 'الكل' ||
(route.status || 'نشط') === selectedStatus.value

return matchesSearch && matchesStatus
})
})

const filteredStops = computed(() => {
const search = searchQuery.value.trim().toLowerCase()

return stopList.value.filter(stop => {
const matchesSearch =
String(stop.id || '').toLowerCase().includes(search) ||
String(stop.name || '').toLowerCase().includes(search)

const matchesRoute =
selectedRoute.value === 'الكل' ||
routeList.value.some(route =>
route.code === selectedRoute.value &&
route.stops?.includes(stop.name)
)

return matchesSearch && matchesRoute
})
})

function openAddRoute() {
formType.value = 'route'
editingId.value = null

form.value = {
code: '',
name: '',
routeNumber: 1,
stopsText: '',
destinationsText: 'جامعة طاهري محمد',
busesAssigned: 0,
status: 'نشط'
}

showForm.value = true
}

function openEditRoute(route) {
formType.value = 'route'
editingId.value = route.localId

form.value = {
code: route.code,
name: route.name,
routeNumber: route.routeNumber,
stopsText: (route.stops || []).join('\n'),
destinationsText: (route.destinations || []).join('\n'),
busesAssigned: route.busesAssigned ?? 0,
status: route.status || 'نشط'
}

showForm.value = true
}

function openAddStop() {
formType.value = 'stop'
editingId.value = null

form.value = {
id: '',
name: '',
latitude: '',
longitude: '',
coordinatesStatus: 'missing',
routeCode: ''
}

showForm.value = true
}

function openEditStop(stop) {
formType.value = 'stop'
editingId.value = stop.id

const assignedRoute = routeList.value.find(route =>
route.stops?.includes(stop.name)
)

form.value = {
id: stop.id,
name: stop.name,
latitude: stop.latitude ?? '',
longitude: stop.longitude ?? '',
coordinatesStatus: stop.coordinatesStatus || 'missing',
routeCode: assignedRoute?.code || ''
}

showForm.value = true
}

function saveRoute() {
if (!form.value.code.trim() || !form.value.name.trim()) {
alert('يرجى إدخال رقم الخط واسم الخط')
return
}

const duplicate = routeList.value.some(route =>
route.code.toLowerCase() === form.value.code.trim().toLowerCase() &&
route.localId !== editingId.value
)

if (duplicate) {
alert('رقم الخط موجود مسبقاً')
return
}

const routeData = {
code: form.value.code.trim(),
name: form.value.name.trim(),
routeNumber: Number(form.value.routeNumber) || 1,
stops: form.value.stopsText
.split('\n')
.map(item => item.trim())
.filter(Boolean),
destinations: form.value.destinationsText
.split('\n')
.map(item => item.trim())
.filter(Boolean),
busesAssigned: Number(form.value.busesAssigned) || 0,
status: form.value.status
}

if (editingId.value !== null) {
const index = routeList.value.findIndex(
route => route.localId === editingId.value
)

if (index !== -1) {
routeList.value[index] = {
...routeList.value[index],
...routeData
}
}
} else {
routeList.value.push({
...routeData,
localId: routeData.code
})
}

showForm.value = false
}

function saveStop() {
if (!form.value.id.trim() || !form.value.name.trim()) {
alert('يرجى إدخال رقم المحطة واسم المحطة')
return
}

const duplicate = stopList.value.some(stop =>
stop.id.toLowerCase() === form.value.id.trim().toLowerCase() &&
stop.id !== editingId.value
)

if (duplicate) {
alert('رقم المحطة موجود مسبقاً')
return
}

const latitude = form.value.latitude === ''
? null
: Number(form.value.latitude)

const longitude = form.value.longitude === ''
? null
: Number(form.value.longitude)

if (
(latitude === null) !== (longitude === null) ||
(latitude !== null &&
(!Number.isFinite(latitude) ||
!Number.isFinite(longitude) ||
latitude < -90 ||
latitude > 90 ||
longitude < -180 ||
longitude > 180))
) {
alert('يرجى إدخال إحداثيات صحيحة أو ترك الحقلين فارغين')
return
}

const oldStop = editingId.value !== null
? stopList.value.find(stop => stop.id === editingId.value)
: null

const stopData = {
id: form.value.id.trim(),
name: form.value.name.trim(),
latitude,
longitude,
coordinatesStatus: latitude === null
? 'missing'
: form.value.coordinatesStatus
}

if (oldStop) {
const oldName = oldStop.name
const index = stopList.value.findIndex(
stop => stop.id === editingId.value
)

stopList.value[index] = stopData

if (oldName !== stopData.name) {
routeList.value.forEach(route => {
route.stops = (route.stops || []).map(name =>
name === oldName ? stopData.name : name
)
})
}
} else {
stopList.value.push(stopData)
}

if (form.value.routeCode) {
const route = routeList.value.find(
item => item.code === form.value.routeCode
)

if (route && !route.stops.includes(stopData.name)) {
route.stops.push(stopData.name)
}
}

showForm.value = false
}

function saveItem() {
if (formType.value === 'route') {
saveRoute()
} else {
saveStop()
}
}

function deleteRoute(id) {
if (!confirm('هل أنت متأكد من حذف هذا الخط؟')) return

routeList.value = routeList.value.filter(
route => route.localId !== id
)
}

function deleteStop(id) {
if (!confirm('هل أنت متأكد من حذف هذه المحطة؟')) return

const stop = stopList.value.find(item => item.id === id)

if (stop) {
routeList.value.forEach(route => {
route.stops = (route.stops || []).filter(
name => name !== stop.name
)
})
}

stopList.value = stopList.value.filter(
item => item.id !== id
)
}

function openDetails(item, type) {
selectedItem.value = item
formType.value = type
showDetails.value = true
}

function getStopCount(route) {
return route.stops?.length || 0
}

function getAssignedRoute(stop) {
return routeList.value
.filter(route => route.stops?.includes(stop.name))
.map(route => route.code)
.join('، ') || 'غير مرتبط'
}

function coordinatesLabel(stop) {
if (stop.latitude === null || stop.longitude === null) {
return 'غير متوفرة'
}

return `${stop.latitude}, ${stop.longitude}`
}

function coordinateStatusLabel(status) {
const labels = {
confirmed: 'مؤكدة',
provided: 'مقدمة',
to_verify: 'تحتاج التحقق',
invalid_verify: 'تحتاج مراجعة',
missing: 'غير متوفرة'
}

return labels[status] || status
}

function statusClass(status) {
return status === 'غير نشط' ? 'inactive' : 'active'
}
</script>

<template>
<section class="routes-page" dir="rtl">

<!-- بطاقات الإحصائيات -->
<div class="statistics-grid">

<article class="stat-card">
<div class="stat-icon orange">
<BusFront />
</div>
<div class="stat-info">
<span>إجمالي الخطوط</span>
<strong>{{ routeList.length }}</strong>
</div>
</article>

<article class="stat-card">
<div class="stat-icon blue">
<MapPin />
</div>
<div class="stat-info">
<span>إجمالي المحطات</span>
<strong>{{ stopList.length }}</strong>
</div>
</article>

</div>

<div class="routes-panel">

<!-- التبويبات -->
<div class="tabs">
<button
:class="{ selected: activeTab === 'routes' }"
@click="activeTab = 'routes'; searchQuery = ''; selectedStatus = 'الكل'"
>
<RouteIcon />
إدارة الخطوط
<span>{{ routeList.length }}</span>
</button>

<button
:class="{ selected: activeTab === 'stops' }"
@click="activeTab = 'stops'; searchQuery = ''; selectedRoute = 'الكل'"
>
<MapPin />
إدارة المحطات
<span>{{ stopList.length }}</span>
</button>
</div>

<!-- أدوات الخطوط -->
<div v-if="activeTab === 'routes'" class="toolbar">

<button class="add-button" @click="openAddRoute">
<Plus />
إضافة خط جديد
</button>

<select v-model="selectedStatus">
<option value="الكل">كل الحالات</option>
<option value="نشط">نشط</option>
<option value="غير نشط">غير نشط</option>
</select>

<div class="search-field">
<Search />
<input
v-model="searchQuery"
placeholder="بحث عن خط (رقم أو اسم...)"
/>
</div>

</div>

<!-- أدوات المحطات -->
<div v-else class="toolbar">

<button class="add-button" @click="openAddStop">
<Plus />
إضافة محطة جديدة
</button>

<select v-model="selectedRoute">
<option value="الكل">كل الخطوط</option>
<option
v-for="route in routeList"
:key="route.localId"
:value="route.code"
>
{{ route.code }} - {{ route.name }}
</option>
</select>

<div class="search-field">
<Search />
<input
v-model="searchQuery"
placeholder="بحث عن محطة (الاسم أو الرقم...)"
/>
</div>

</div>

<!-- جدول الخطوط -->
<div v-if="activeTab === 'routes'" class="table-container">

<table class="data-table">
<thead>
<tr>
<th>رقم الخط</th>
<th>اسم الخط</th>
<th>عدد المحطات</th>
<th>الحافلات المخصصة</th>
<th>الحالة</th>
<th>الإجراءات</th>
</tr>
</thead>

<tbody>
<tr
v-for="route in filteredRoutes"
:key="route.localId"
>
<td>
<span class="code-badge">{{ route.code }}</span>
</td>

<td class="name-cell">{{ route.name }}</td>

<td>
<span class="count-cell">
<MapPin />
{{ getStopCount(route) }}
</span>
</td>

<td>{{ route.busesAssigned ?? 0 }}</td>

<td>
<span
class="status-badge"
:class="statusClass(route.status || 'نشط')"
>
<span class="status-dot"></span>
{{ route.status || 'نشط' }}
</span>
</td>

<td>
<div class="actions">
<button class="action view" @click="openDetails(route, 'route')" title="عرض">
<Eye />
</button>
<button class="action edit" @click="openEditRoute(route)" title="تعديل">
<Pencil />
</button>
<button class="action delete" @click="deleteRoute(route.localId)" title="حذف">
<Trash2 />
</button>
</div>
</td>
</tr>

<tr v-if="filteredRoutes.length === 0">
<td colspan="6" class="empty-state">
لا توجد خطوط مطابقة للبحث.
</td>
</tr>
</tbody>
</table>

</div>

<!-- جدول المحطات -->
<div v-else class="table-container">

<table class="data-table">
<thead>
<tr>
<th>رقم المحطة</th>
<th>اسم المحطة</th>
<th>الخطوط المرتبطة</th>
<th>الإحداثيات</th>
<th>حالة الإحداثيات</th>
<th>الإجراءات</th>
</tr>
</thead>

<tbody>
<tr
v-for="stop in filteredStops"
:key="stop.id"
>
<td>
<span class="code-badge">{{ stop.id }}</span>
</td>

<td class="name-cell">{{ stop.name }}</td>

<td>{{ getAssignedRoute(stop) }}</td>

<td class="coordinates">
{{ coordinatesLabel(stop) }}
</td>

<td>
<span
class="coordinate-badge"
:class="stop.coordinatesStatus"
>
{{ coordinateStatusLabel(stop.coordinatesStatus) }}
</span>
</td>

<td>
<div class="actions">
<button class="action view" @click="openDetails(stop, 'stop')" title="عرض">
<Eye />
</button>
<button class="action edit" @click="openEditStop(stop)" title="تعديل">
<Pencil />
</button>
<button class="action delete" @click="deleteStop(stop.id)" title="حذف">
<Trash2 />
</button>
</div>
</td>
</tr>

<tr v-if="filteredStops.length === 0">
<td colspan="6" class="empty-state">
لا توجد محطات مطابقة للبحث.
</td>
</tr>
</tbody>
</table>

</div>

<div class="table-footer">
<span v-if="activeTab === 'routes'">
عرض {{ filteredRoutes.length }} من {{ routeList.length }} خط
</span>
<span v-else>
عرض {{ filteredStops.length }} من {{ stopList.length }} محطة
</span>
</div>

</div>

<!-- نافذة إضافة وتعديل -->
<div
v-if="showForm"
class="modal-overlay"
@click.self="showForm = false"
>
<div class="data-modal">

<div class="modal-header">
<div>
<h2>
{{
formType === 'route'
? (editingId !== null ? 'تعديل الخط' : 'إضافة خط جديد')
: (editingId !== null ? 'تعديل المحطة' : 'إضافة محطة جديدة')
}}
</h2>
<p>أدخل المعلومات المطلوبة</p>
</div>

<button class="close-button" @click="showForm = false">
<X />
</button>
</div>

<!-- نموذج الخط -->
<div v-if="formType === 'route'" class="form-grid">

<label>
رقم الخط *
<input v-model="form.code" placeholder="مثال: KND-02" />
</label>

<label>
اسم الخط *
<input v-model="form.name" placeholder="اسم المنطقة أو المسار" />
</label>

<label>
رقم المسار
<input v-model="form.routeNumber" type="number" min="1" />
</label>

<label>
عدد الحافلات المخصصة
<input v-model="form.busesAssigned" type="number" min="0" />
</label>

<label>
الحالة
<select v-model="form.status">
<option>نشط</option>
<option>غير نشط</option>
</select>
</label>

<label class="full-width">
المحطات التابعة للخط
<textarea
v-model="form.stopsText"
rows="5"
placeholder="اكتب اسم كل محطة في سطر مستقل"
></textarea>
</label>

<label class="full-width">
الوجهات
<textarea
v-model="form.destinationsText"
rows="3"
placeholder="اكتب كل وجهة في سطر مستقل"
></textarea>
</label>

</div>

<!-- نموذج المحطة -->
<div v-else class="form-grid">

<label>
رقم المحطة *
<input v-model="form.id" placeholder="مثال: STOP-051" />
</label>

<label>
اسم المحطة *
<input v-model="form.name" placeholder="اسم المحطة" />
</label>

<label>
خط النقل
<select v-model="form.routeCode">
<option value="">بدون ربط بخط</option>
<option
v-for="route in routeList"
:key="route.localId"
:value="route.code"
>
{{ route.code }} - {{ route.name }}
</option>
</select>
</label>

<label>
حالة الإحداثيات
<select v-model="form.coordinatesStatus">
<option value="confirmed">مؤكدة</option>
<option value="provided">مقدمة</option>
<option value="to_verify">تحتاج التحقق</option>
<option value="invalid_verify">تحتاج مراجعة</option>
<option value="missing">غير متوفرة</option>
</select>
</label>

<label>
خط العرض Latitude
<input
v-model="form.latitude"
type="number"
step="any"
placeholder="31.000000"
/>
</label>

<label>
خط الطول Longitude
<input
v-model="form.longitude"
type="number"
step="any"
placeholder="-2.000000"
/>
</label>

</div>

<div class="modal-footer">
<button class="cancel-button" @click="showForm = false">
إلغاء
</button>

<button class="save-button" @click="saveItem">
<Save />
حفظ
</button>
</div>

</div>
</div>

<!-- نافذة التفاصيل -->
<div
v-if="showDetails && selectedItem"
class="modal-overlay"
@click.self="showDetails = false"
>
<div class="data-modal">

<div class="modal-header">
<div>
<h2>
{{ formType === 'route' ? 'تفاصيل الخط' : 'تفاصيل المحطة' }}
</h2>
<p>المعلومات المسجلة</p>
</div>

<button class="close-button" @click="showDetails = false">
<X />
</button>
</div>

<template v-if="formType === 'route'">
<div class="details-list">
<p><strong>رقم الخط:</strong> {{ selectedItem.code }}</p>
<p><strong>اسم الخط:</strong> {{ selectedItem.name }}</p>
<p><strong>رقم المسار:</strong> {{ selectedItem.routeNumber }}</p>
<p><strong>عدد الحافلات المخصصة:</strong> {{ selectedItem.busesAssigned }}</p>
<p><strong>الحالة:</strong> {{ selectedItem.status || 'نشط' }}</p>
<p><strong>المحطات:</strong></p>
<ul>
<li v-for="(stop, index) in selectedItem.stops" :key="index">
{{ stop }}
</li>
</ul>
<p><strong>الوجهات:</strong></p>
<ul>
<li v-for="(destination, index) in selectedItem.destinations" :key="index">
{{ destination }}
</li>
</ul>
</div>
</template>

<template v-else>
<div class="details-list">
<p><strong>رقم المحطة:</strong> {{ selectedItem.id }}</p>
<p><strong>اسم المحطة:</strong> {{ selectedItem.name }}</p>
<p><strong>الإحداثيات:</strong> {{ coordinatesLabel(selectedItem) }}</p>
<p><strong>حالة الإحداثيات:</strong> {{ coordinateStatusLabel(selectedItem.coordinatesStatus) }}</p>
<p><strong>الخطوط المرتبطة:</strong> {{ getAssignedRoute(selectedItem) }}</p>
</div>
</template>

<button class="save-button details-close" @click="showDetails = false">
إغلاق
</button>

</div>
</div>

</section>
</template>

<style scoped>
.routes-page {
width: 100%;
color: #172d4d;
}

.statistics-grid {
display: grid;
grid-template-columns: repeat(2, minmax(0, 1fr));
gap: 14px;
margin-bottom: 20px;
}

.stat-card {
min-height: 125px;
padding: 20px;
display: flex;
align-items: center;
gap: 18px;
border: 1px solid #e8edf4;
border-radius: 19px;
background: white;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.stat-icon {
width: 55px;
height: 55px;
display: grid;
place-items: center;
border-radius: 50%;
}

.stat-icon svg {
width: 29px;
height: 29px;
}

.stat-icon.orange {
background: #fff1df;
color: #ec8a16;
}

.stat-icon.blue {
background: #e8f2ff;
color: #0878cf;
}

.stat-info {
display: flex;
flex-direction: column;
gap: 8px;
}

.stat-info span {
font-size: 16px;
font-weight: 700;
color: #263b55;
}

.stat-info strong {
font-size: 34px;
font-weight: 800;
color: #142e52;
}

.routes-panel {
padding: 20px;
border: 1px solid #e8edf4;
border-radius: 19px;
background: white;
box-shadow: 0 4px 14px rgba(31, 56, 85, 0.06);
}

.tabs {
display: flex;
gap: 10px;
padding-bottom: 18px;
border-bottom: 1px solid #edf0f5;
margin-bottom: 18px;
}

.tabs button {
display: flex;
align-items: center;
gap: 9px;
padding: 12px 18px;
border: 1px solid #e0e7ef;
border-radius: 10px;
background: white;
color: #53677f;
font-family: inherit;
font-weight: 700;
cursor: pointer;
}

.tabs button svg {
width: 19px;
height: 19px;
}

.tabs button span {
min-width: 24px;
padding: 3px 6px;
border-radius: 15px;
background: #edf2f8;
text-align: center;
font-size: 11px;
}

.tabs button.selected {
background: #0878cf;
border-color: #0878cf;
color: white;
}

.tabs button.selected span {
background: rgba(255,255,255,0.2);
color: white;
}

.toolbar {
display: flex;
align-items: center;
gap: 12px;
margin-bottom: 20px;
flex-wrap: wrap;
}

.add-button,
.save-button {
min-height: 47px;
display: flex;
align-items: center;
justify-content: center;
gap: 8px;
padding: 0 18px;
border: none;
border-radius: 11px;
background: #0878cf;
color: white;
font-family: inherit;
font-size: 13px;
font-weight: 700;
cursor: pointer;
}

.add-button svg,
.save-button svg {
width: 19px;
height: 19px;
}

.add-button:hover,
.save-button:hover {
background: #0565b1;
}

.toolbar select {
min-height: 47px;
min-width: 145px;
padding: 0 13px;
border: 1px solid #e0e7ef;
border-radius: 11px;
background: white;
color: #344b65;
font-family: inherit;
font-size: 13px;
}

.search-field {
min-height: 47px;
flex: 1;
min-width: 200px;
display: flex;
align-items: center;
gap: 10px;
padding: 0 13px;
border: 1px solid #e0e7ef;
border-radius: 11px;
}

.search-field svg {
width: 19px;
color: #657991;
}

.search-field input {
width: 100%;
border: none;
outline: none;
font-family: inherit;
font-size: 13px;
}

.table-container {
width: 100%;
overflow-x: auto;
}

.data-table {
width: 100%;
border-collapse: collapse;
text-align: right;
white-space: nowrap;
}

.data-table thead {
background: #edf2f8;
}

.data-table th {
padding: 15px 12px;
color: #293f5b;
font-size: 13px;
font-weight: 800;
}

.data-table td {
padding: 15px 12px;
border-bottom: 1px solid #edf0f5;
color: #263b55;
font-size: 12px;
}

:global(.app-layout.dark-mode .routes-page .data-table thead th) {
background: #ffffff !important;
color: #173e68 !important;
}
.code-badge {
display: inline-block;
min-width: 55px;
padding: 7px 12px;
border-radius: 22px;
background: #e6f0ff;
color: #1643a3;
font-weight: 800;
text-align: center;
}

.name-cell {
font-weight: 700;
}

.count-cell {
display: inline-flex;
align-items: center;
gap: 7px;
font-weight: 700;
}

.count-cell svg {
width: 18px;
height: 18px;
color: #0878cf;
}

.status-badge {
display: inline-flex;
align-items: center;
gap: 8px;
padding: 7px 13px;
border-radius: 22px;
font-size: 11px;
font-weight: 800;
}

.status-badge.active {
background: #e6f8eb;
color: #168747;
}

.status-badge.inactive {
background: #ffebed;
color: #d72e3b;
}

.status-dot {
width: 9px;
height: 9px;
border-radius: 50%;
background: currentColor;
}

.coordinate-badge {
display: inline-block;
padding: 6px 10px;
border-radius: 20px;
font-size: 11px;
font-weight: 700;
}

.coordinate-badge.confirmed {
background: #e6f8eb;
color: #168747;
}

.coordinate-badge.provided {
background: #e8f2ff;
color: #0878cf;
}

.coordinate-badge.to_verify,
.coordinate-badge.invalid_verify {
background: #fff2df;
color: #c77a18;
}

.coordinate-badge.missing {
background: #ffebed;
color: #d72e3b;
}

.coordinates {
direction: ltr;
text-align: right;
}

.actions {
display: flex;
gap: 6px;
}

.action {
width: 33px;
height: 33px;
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
height: 150px;
text-align: center;
color: #8997a9;
font-size: 13px;
}

.table-footer {
padding-top: 17px;
color: #64768c;
font-size: 12px;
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

.data-modal {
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
.form-grid select,
.form-grid textarea {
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

.form-grid textarea {
resize: vertical;
line-height: 1.8;
}

.form-grid input:focus,
.form-grid select:focus,
.form-grid textarea:focus {
border-color: #0878cf;
box-shadow: 0 0 0 3px rgba(8, 120, 207, 0.08);
}

.full-width {
grid-column: 1 / -1;
}

.modal-footer {
display: flex;
justify-content: flex-end;
gap: 10px;
margin-top: 25px;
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
gap: 9px;
padding-bottom: 20px;
}

.details-list p {
margin: 0;
padding: 11px;
border-radius: 9px;
background: #f5f8fc;
color: #40546d;
font-size: 13px;
}

.details-list ul {
margin: 0;
padding: 0 28px 10px 0;
color: #40546d;
line-height: 2;
font-size: 13px;
}

.details-close {
width: 100%;
}

@media (max-width: 850px) {
.toolbar {
align-items: stretch;
}

.search-field {
min-width: 100%;
}
}

@media (max-width: 600px) {
.statistics-grid {
gap: 9px;
}

.stat-card {
min-height: 90px;
padding: 12px;
gap: 9px;
}

.stat-icon {
width: 40px;
height: 40px;
}

.stat-info span {
font-size: 12px;
}

.stat-info strong {
font-size: 25px;
}

.tabs {
flex-direction: column;
}

.form-grid {
grid-template-columns: 1fr;
}

.full-width {
grid-column: auto;
}

.routes-panel {
padding: 13px;
}
}

:global(.app-layout.dark-mode .routes-page .stat-card) {
background: #103C64 !important;
border-color: #1c527d !important;
color: #ffffff !important;
}

:global(.app-layout.dark-mode .routes-page .stat-card span),
:global(.app-layout.dark-mode .routes-page .stat-card strong) {
color: #ffffff !important;
}

</style>

