<script setup>
import { ref, computed } from 'vue'
import {
Users,
UserCheck,
CalendarDays,
UserX,
Search,
Plus,
Eye,
Pencil,
Trash2,
X,
Phone,
BusFront,
Route
} from 'lucide-vue-next'

const drivers = ref([])

const searchQuery = ref('')
const selectedStatus = ref('الكل')
const showForm = ref(false)
const editingDriverId = ref(null)

const form = ref({
name: '',
phone: '',
bus: '',
route: '',
status: 'متاح'
})

const filteredDrivers = computed(() => {
return drivers.value.filter(driver => {
const matchesSearch =
driver.name.includes(searchQuery.value) ||
driver.phone.includes(searchQuery.value)

const matchesStatus =
selectedStatus.value === 'الكل' ||
driver.status === selectedStatus.value

return matchesSearch && matchesStatus
})
})

const totalDrivers = computed(() => drivers.value.length)
const availableDrivers = computed(() =>
drivers.value.filter(driver => driver.status === 'متاح').length
)
const onLeaveDrivers = computed(() =>
drivers.value.filter(driver => driver.status === 'في إجازة').length
)
const unavailableDrivers = computed(() =>
drivers.value.filter(driver => driver.status === 'غير متاح').length
)

function openAddForm() {
editingDriverId.value = null
form.value = {
name: '',
phone: '',
bus: '',
route: '',
status: 'متاح'
}
showForm.value = true
}

function saveDriver() {
if (
!form.value.name.trim() ||
!form.value.phone.trim()
) {
alert('يرجى إدخال اسم السائق ورقم الهاتف')
return
}

if (editingDriverId.value !== null) {
const index = drivers.value.findIndex(
driver => driver.id === editingDriverId.value
)

if (index !== -1) {
drivers.value[index] = {
...form.value,
id: editingDriverId.value
}
}
} else {
drivers.value.push({
...form.value,
id: Date.now()
})
}

showForm.value = false
}

function editDriver(driver) {
editingDriverId.value = driver.id
form.value = { ...driver }
showForm.value = true
}

function deleteDriver(id) {
const confirmed = confirm('هل تريد حذف بيانات هذا السائق؟')

if (confirmed) {
drivers.value = drivers.value.filter(
driver => driver.id !== id
)
}
}

function viewDriver(driver) {
alert(
`اسم السائق: ${driver.name}\nرقم الهاتف: ${driver.phone}\nالحالة: ${driver.status}`
)
}
</script>

<template>
<section class="drivers-page" dir="rtl">

<div class="drivers-stats">

<article class="driver-stat-card total">
<div class="stat-icon"><Users /></div>
<div>
<span>إجمالي السائقين</span>
<strong>{{ totalDrivers }}</strong>
</div>
</article>

<article class="driver-stat-card available">
<div class="stat-icon"><UserCheck /></div>
<div>
<span>متاحون</span>
<strong>{{ availableDrivers }}</strong>
</div>
</article>

<article class="driver-stat-card leave">
<div class="stat-icon"><CalendarDays /></div>
<div>
<span>في إجازة</span>
<strong>{{ onLeaveDrivers }}</strong>
</div>
</article>

<article class="driver-stat-card unavailable">
<div class="stat-icon"><UserX /></div>
<div>
<span>غير متاحين</span>
<strong>{{ unavailableDrivers }}</strong>
</div>
</article>

</div>

<div class="drivers-panel">

<div class="drivers-toolbar">

<button class="add-driver-button" @click="openAddForm">
<Plus />
إضافة سائق جديد
</button>

<div class="toolbar-filters">

<div class="search-box">
<Search />
<input
v-model="searchQuery"
type="text"
placeholder="ابحث عن سائق بالاسم أو رقم الهاتف..."
/>
</div>

<select v-model="selectedStatus">
<option>الكل</option>
<option>متاح</option>
<option>في إجازة</option>
<option>غير متاح</option>
</select>

</div>

</div>

<div class="table-wrapper">
<table class="drivers-table">
<thead>
<tr>
<th>رقم السائق</th>
<th>اسم السائق</th>
<th>رقم الهاتف</th>
<th>الحافلة المخصصة</th>
<th>الخط</th>
<th>الحالة</th>
<th>الإجراءات</th>
</tr>
</thead>

<tbody>
<tr v-for="(driver, index) in filteredDrivers" :key="driver.id">
<td>{{ String(index + 1).padStart(3, '0') }}</td>
<td>{{ driver.name }}</td>
<td>{{ driver.phone }}</td>
<td>{{ driver.bus || '—' }}</td>
<td>{{ driver.route || '—' }}</td>
<td>
<span class="status-pill" :class="driver.status">
{{ driver.status }}
</span>
</td>
<td>
<div class="row-actions">
<button class="action-button view" title="عرض" @click="viewDriver(driver)">
<Eye />
</button>
<button class="action-button edit" title="تعديل" @click="editDriver(driver)">
<Pencil />
</button>
<button class="action-button delete" title="حذف" @click="deleteDriver(driver.id)">
<Trash2 />
</button>
</div>
</td>
</tr>

<tr v-if="filteredDrivers.length === 0">
<td colspan="7" class="empty-state">
<Users />
<strong>لا توجد بيانات سائقين حالياً</strong>
<span>يمكنك إضافة سائق جديد باستعمال الزر أعلاه.</span>
</td>
</tr>
</tbody>
</table>
</div>

<div class="table-footer">
عرض {{ filteredDrivers.length }} من {{ totalDrivers }} سائق
</div>

</div>

<div v-if="showForm" class="modal-overlay" @click.self="showForm = false">
<div class="driver-modal">

<div class="modal-header">
<h2>{{ editingDriverId !== null ? 'تعديل بيانات السائق' : 'إضافة سائق جديد' }}</h2>
<button class="close-button" @click="showForm = false">
<X />
</button>
</div>

<div class="form-fields">

<label>
اسم السائق
<input v-model="form.name" placeholder="أدخل اسم السائق" />
</label>

<label>
رقم الهاتف
<input v-model="form.phone" type="tel" placeholder="أدخل رقم الهاتف" />
</label>

<label>
الحافلة المخصصة
<input v-model="form.bus" placeholder="رقم الحافلة (اختياري)" />
</label>

<label>
الخط
<input v-model="form.route" placeholder="رمز الخط (اختياري)" />
</label>

<label>
حالة السائق
<select v-model="form.status">
<option>متاح</option>
<option>في إجازة</option>
<option>غير متاح</option>
</select>
</label>

</div>

<div class="modal-actions">
<button class="cancel-button" @click="showForm = false">إلغاء</button>
<button class="save-button" @click="saveDriver">حفظ البيانات</button>
</div>

</div>
</div>

</section>
</template>

<style scoped>
.drivers-page {
width: 100%;
color: #183451;
}

.drivers-stats {
display: grid;
grid-template-columns: repeat(4, minmax(0, 1fr));
gap: 14px;
margin-bottom: 20px;
}

.driver-stat-card {
min-height: 105px;
padding: 16px 18px;
display: flex;
align-items: center;
gap: 15px;
background: #fff;
border: 1px solid #e5ebf3;
border-radius: 18px;
box-shadow: 0 4px 12px rgba(27, 57, 91, 0.06);
}

.driver-stat-card .stat-icon {
width: 48px;
height: 48px;
border-radius: 14px;
display: grid;
place-items: center;
flex-shrink: 0;
}

.stat-icon svg {
width: 25px;
height: 25px;
}

.driver-stat-card span {
display: block;
font-size: 14px;
font-weight: 700;
color: #52647a;
margin-bottom: 5px;
}

.driver-stat-card strong {
font-size: 27px;
font-weight: 800;
color: #183451;
}

.total .stat-icon {
background: #e8f1ff;
color: #1681df;
}

.available .stat-icon {
background: #e8f8ed;
color: #159447;
}

.leave .stat-icon {
background: #fff2df;
color: #e58a18;
}

.unavailable .stat-icon {
background: #fdeaea;
color: #d93636;
}

.drivers-panel {
background: #fff;
border: 1px solid #e5ebf3;
border-radius: 19px;
padding: 20px;
box-shadow: 0 4px 14px rgba(27, 57, 91, 0.06);
}

.drivers-toolbar {
display: flex;
justify-content: space-between;
align-items: center;
gap: 14px;
margin-bottom: 20px;
flex-wrap: wrap;
}

.add-driver-button,
.save-button {
border: none;
background: #0878cf;
color: white;
border-radius: 12px;
padding: 13px 18px;
font-family: inherit;
font-weight: 700;
font-size: 14px;
display: flex;
align-items: center;
justify-content: center;
gap: 8px;
cursor: pointer;
}

.add-driver-button:hover,
.save-button:hover {
background: #0566b2;
}

.add-driver-button svg {
width: 19px;
height: 19px;
}

.toolbar-filters {
display: flex;
gap: 12px;
flex: 1;
justify-content: flex-start;
}

.search-box {
min-width: 230px;
max-width: 400px;
flex: 1;
display: flex;
align-items: center;
gap: 9px;
padding: 0 13px;
border: 1px solid #dfe6ef;
border-radius: 12px;
background: #fff;
}

.search-box svg {
width: 19px;
color: #71839a;
flex-shrink: 0;
}

.search-box input {
width: 100%;
border: none;
outline: none;
padding: 13px 0;
font-family: inherit;
font-size: 13px;
background: transparent;
}

.toolbar-filters select,
.form-fields input,
.form-fields select {
border: 1px solid #dfe6ef;
border-radius: 11px;
padding: 12px;
background: #fff;
color: #183451;
font-family: inherit;
outline: none;
}

.toolbar-filters select {
min-width: 135px;
}

.table-wrapper {
width: 100%;
overflow-x: auto;
}

.drivers-table {
width: 100%;
border-collapse: collapse;
text-align: right;
white-space: nowrap;
}

.drivers-table thead {
background: #edf2f8;
}

.drivers-table th {
padding: 15px 12px;
font-size: 13px;
color: #233e5b;
font-weight: 800;
}

.drivers-table td {
padding: 13px 12px;
border-bottom: 1px solid #edf0f5;
font-size: 13px;
color: #344b65;
}

.drivers-table tbody tr:hover {
background: #f8fbff;
}

.status-pill {
display: inline-block;
border-radius: 20px;
padding: 6px 13px;
font-size: 12px;
font-weight: 700;
}

.status-pill.متاح {
background: #e8f8ed;
color: #138a40;
}

.status-pill.في.إجازة {
background: #fff2df;
color: #d77c0b;
}

.status-pill.غير.متاح {
background: #fdeaea;
color: #d12d2d;
}

.row-actions {
display: flex;
gap: 7px;
}

.action-button {
width: 34px;
height: 34px;
border: none;
border-radius: 9px;
display: grid;
place-items: center;
cursor: pointer;
}

.action-button svg {
width: 17px;
height: 17px;
}

.action-button.view,
.action-button.edit {
background: #e8f2ff;
color: #0878cf;
}

.action-button.delete {
background: #fdeaea;
color: #d93636;
}

.empty-state {
height: 190px;
text-align: center !important;
color: #7b8ba0 !important;
}

.empty-state svg {
display: block;
width: 35px;
height: 35px;
margin: 0 auto 10px;
color: #9aabc0;
}

.empty-state strong,
.empty-state span {
display: block;
margin: 5px;
}

.table-footer {
padding-top: 16px;
color: #71839a;
font-size: 13px;
}

.modal-overlay {
position: fixed;
inset: 0;
z-index: 1000;
background: rgba(15, 35, 58, 0.48);
display: grid;
place-items: center;
padding: 20px;
}

.driver-modal {
width: min(100%, 520px);
background: white;
border-radius: 18px;
padding: 22px;
box-shadow: 0 15px 45px rgba(0, 0, 0, 0.18);
}

.modal-header {
display: flex;
justify-content: space-between;
align-items: center;
margin-bottom: 20px;
}

.modal-header h2 {
font-size: 19px;
margin: 0;
}

.close-button {
width: 35px;
height: 35px;
border: none;
border-radius: 9px;
background: #f0f3f8;
color: #52647a;
cursor: pointer;
}

.form-fields {
display: grid;
grid-template-columns: 1fr 1fr;
gap: 15px;
}

.form-fields label {
display: flex;
flex-direction: column;
gap: 8px;
font-size: 13px;
font-weight: 700;
color: #52647a;
}

.form-fields input,
.form-fields select {
width: 100%;
box-sizing: border-box;
font-size: 13px;
}

.modal-actions {
display: flex;
justify-content: flex-end;
gap: 10px;
margin-top: 23px;
}

.cancel-button {
border: 1px solid #dfe6ef;
background: #fff;
color: #52647a;
border-radius: 11px;
padding: 12px 18px;
font-family: inherit;
font-weight: 700;
cursor: pointer;
}

@media (max-width: 900px) {
.drivers-stats {
grid-template-columns: repeat(2, minmax(0, 1fr));
}
}

@media (max-width: 600px) {
.drivers-stats {
grid-template-columns: 1fr 1fr;
gap: 9px;
}

.driver-stat-card {
min-height: 85px;
padding: 10px;
gap: 8px;
}

.drivers-panel {
padding: 12px;
}

.toolbar-filters {
width: 100%;
flex-direction: column;
}

.search-box {
max-width: none;
}

.form-fields {
grid-template-columns: 1fr;
}
}
:global(.app-layout.dark-mode .drivers-page .drivers-table thead th) {
background: #ffffff !important;
color: #173e68 !important;
}

/* بطاقات الإحصائيات في الوضع الداكن */
:global(.app-layout.dark-mode .drivers-page .driver-stat-card) {
background: #103C64 !important;
color: #ffffff !important;
border-color: #1c527d !important;
}

:global(.app-layout.dark-mode .drivers-page .driver-stat-card span),
:global(.app-layout.dark-mode .drivers-page .driver-stat-card strong) {
color: #ffffff !important;
}
</style>

