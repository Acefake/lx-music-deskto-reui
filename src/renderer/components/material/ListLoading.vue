<template>
  <div :class="$style.loading" role="status">
    <span :class="$style.wave" aria-hidden="true">
      <i v-for="n in 5" :key="n" data-loading-bar />
    </span>
    {{ $t('list__loading') }}
  </div>
</template>

<style module>
.loading {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--color-font);
  font-size: 14px;
  line-height: 24px;
  letter-spacing: .04em;
}

.wave {
  display: flex;
  align-items: center;
  gap: 3px;
  color: var(--moss-action, #c4d489);
}

.wave i {
  width: 3px;
  height: 20px;
  border-radius: 2px;
  background: currentColor;
  animation: pulse 960ms ease-in-out infinite;
}

.wave i:nth-child(1) { height: 10px; animation-delay: -240ms; }
.wave i:nth-child(2) { height: 16px; animation-delay: -400ms; }
.wave i:nth-child(3) { animation-delay: -560ms; }
.wave i:nth-child(4) { height: 16px; animation-delay: -720ms; }
.wave i:nth-child(5) { height: 10px; animation-delay: -880ms; }

@keyframes pulse {
  0%, 100% { transform: scaleY(.35); opacity: .55; }
  50% { transform: scaleY(1); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .wave i { animation: none; }
}
</style>
