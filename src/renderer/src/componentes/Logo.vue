<script setup lang="ts">
// O mesmo desenho de resources/logo.svg, que vira o ícone do .exe e da bandeja.
defineProps<{ tamanho?: number }>()
</script>

<template>
    <svg :width="tamanho ?? 38" :height="tamanho ?? 38" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <linearGradient id="logo-ouro" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f3d488" />
                <stop offset="1" stop-color="#b3832c" />
            </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="#14151a" />
        <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#d4a64a" stroke-opacity=".28" stroke-width="1.5" />
        <path d="M32 9.5 51.5 20.75v22.5L32 54.5 12.5 43.25v-22.5z" fill="none" stroke="url(#logo-ouro)" stroke-width="3.6" stroke-linejoin="round" />
        <path d="M21 39.5l7.5-7.5 5.5 4.5 9-10" fill="none" stroke="url(#logo-ouro)" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="43" cy="26.5" r="3.2" fill="#f3d488" />
    </svg>
</template>
