<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import Header from './components/Header.vue'
import Hero from './components/Hero.vue'
import Projects from './components/Projects.vue'
import Results from './components/Results.vue'
import Contact from './components/Contact.vue'
import PasswordModal from './components/PasswordModal.vue'
import { initScrollRipple } from './scrollRipple'

const isPasswordModalOpen = ref(false)

function openCase() {
  isPasswordModalOpen.value = true
}

// Встроенная копия: страница живёт внутри «леса», шапка у обеих версий одна — родительская.
// Поэтому своя шапка здесь не рисуется, а родитель просит прокрутить к проектам или наверх
// и узнаёт, когда открыта шторка с паролем (чтобы убрать шапку с её пути).
const embedded = window.parent !== window
const say = (m) => { if (embedded) window.parent.postMessage(m, '*') }
watch(isPasswordModalOpen, (open) => say({ type: 'portfolio-modal', open }))
function onParentMessage(e) {
  if (e.source !== window.parent || !e.data || e.data.type !== 'portfolio-goto') return
  const behavior = e.data.instant ? 'auto' : 'smooth'
  if (e.data.to === 'top') window.scrollTo({ top: 0, behavior })
  if (e.data.to === 'projects') {
    const el = document.querySelector('.projects')
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior })
  }
}

// Почтовые ссылки открываются не везде (во встроенных просмотрщиках — почти никогда),
// поэтому по нажатию адрес ещё и копируется, а внизу на пару секунд появляется подсказка.
let mailToast = null
let mailToastTimer = 0
function onMailClick(e) {
  const a = e.target.closest?.('a[href^="mailto:"]')
  if (!a) return
  const address = a.getAttribute('href').slice(7).split('?')[0]
  const show = (text) => {
    if (!mailToast) {
      mailToast = document.createElement('div')
      mailToast.setAttribute('role', 'status')
      mailToast.style.cssText =
        'position:fixed;left:50%;bottom:28px;z-index:1000;transform:translateX(-50%);padding:10px 16px;background:#fff;color:#0e0e0e;' +
        "border:1px solid #0e0e0e;font:16px/1.3 'Helvetica Neue',Helvetica,Arial,sans-serif;white-space:nowrap;transition:opacity .3s;pointer-events:none"
      document.body.appendChild(mailToast)
    }
    mailToast.textContent = text
    mailToast.style.opacity = '1'
    clearTimeout(mailToastTimer)
    mailToastTimer = setTimeout(() => { mailToast.style.opacity = '0' }, 3200)
  }
  const copied = navigator.clipboard?.writeText(address)
  if (copied) copied.then(() => show('Адрес скопирован: ' + address), () => show(address))
  else show(address)
}

let stopScrollRipple = null

onMounted(() => {
  stopScrollRipple = initScrollRipple()
  window.addEventListener('message', onParentMessage)
  document.addEventListener('click', onMailClick)
  say({ type: 'portfolio-classic-ready' })
})

onBeforeUnmount(() => {
  stopScrollRipple?.()
  window.removeEventListener('message', onParentMessage)
  document.removeEventListener('click', onMailClick)
})
</script>

<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true" focusable="false">
    <filter id="scroll-ripple-filter" x="-20%" y="-20%" width="140%" height="140%">
      <!-- Same noise field as the hover/flip melt filters (baseFrequency
           0.012 0.022, 3 octaves) so scrolling and hovering warp images with
           the same character — only the trigger and scale differ. No edge
           containment here (unlike the hover filters) — this one also runs
           on thin decorative elements (Results' stems), where an erode wide
           enough to matter would erase them outright. Photos that need
           clean edges under scroll get their own contained variant instead
           (see project-scroll-ripple-filter in Projects.vue). -->
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves="3" seed="7" result="noise" />
      <feDisplacementMap
        id="scroll-ripple-displacement"
        in="SourceGraphic"
        in2="noise"
        scale="0"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>

  <Header v-if="!embedded" />
  <Hero />
  <Projects @open-case="openCase" />
  <Results />
  <Contact />
  <PasswordModal :open="isPasswordModalOpen" @close="isPasswordModalOpen = false" />
</template>
