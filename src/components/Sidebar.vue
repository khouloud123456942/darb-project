<script setup>
import { ref } from 'vue'

import {
House,
MapPin,
BusFront,
Users,
CalendarDays,
Route,
ChartColumn,
Settings,
LogOut
} from 'lucide-vue-next'

const activePage = ref('الرئيسية')
const emit = defineEmits(['navigate'])
const menuItems = [
{ name: 'الرئيسية', icon: House },
{ name: 'مراقبة الحافلات', icon: MapPin },
{ name: 'إدارة الحافلات', icon: BusFront },
{ name: 'إدارة السائقين', icon: Users },
{ name: 'الرحلات والمواعيد', icon: CalendarDays },
{ name: 'الخطوط والمحطات', icon: Route },
{ name: 'التقارير', icon: ChartColumn },
{ name: 'الإعدادات', icon: Settings }
]
</script>

<template>
<aside class="sidebar" dir="rtl">

<div class="logo-container">
    <img
:src="'/darb-logo.png'"
alt="DARB"
class="logo-image"
/>

</div>

<nav class="menu">
<button
v-for="item in menuItems"
:key="item.name"
class="menu-item"
:class="{ active: activePage === item.name }"
@click="activePage = item.name; emit('navigate', item.name)"
>
<component :is="item.icon" class="menu-icon" />
<span>{{ item.name }}</span>
</button>
</nav>

<div class="sidebar-footer">
<button class="logout-button">
<LogOut class="menu-icon" />
<span>تسجيل الخروج</span>
</button>
</div>

</aside>
</template>

<style scoped>
.sidebar {
width: 270px;
min-height: 100vh;
background: linear-gradient(180deg, #102f55, #0b2342);
color: white;
display: flex;
flex-direction: column;
padding: 24px 16px;
flex-shrink: 0;
font-family: Arial, sans-serif;
}

.logo-container {
height: 155px;
display: flex;
align-items: center;
justify-content: center;
margin-bottom: 24px;
}

.logo-image {
width: 155px;
height: 145px;
object-fit: contain;
}

.menu {
display: flex;
flex-direction: column;
gap: 9px;
}

.menu-item,
.logout-button {
width: 100%;
min-height: 52px;
border: none;
border-radius: 12px;
background: transparent;
color: #f5f8ff;
display: flex;
align-items: center;
gap: 14px;
padding: 12px 15px;
font-size: 16px;
cursor: pointer;
text-align: right;
transition: 0.2s ease;
}

.menu-item:hover,
.logout-button:hover {
background: rgba(255, 255, 255, 0.10);
}

.menu-item.active {
background: #168bd2;
box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
font-weight: bold;
}

.menu-icon {
width: 23px;
height: 23px;
flex-shrink: 0;
stroke-width: 2;
}

.sidebar-footer {
margin-top: auto;
border-top: 1px solid rgba(255, 255, 255, 0.25);
padding-top: 20px;
}
</style>
