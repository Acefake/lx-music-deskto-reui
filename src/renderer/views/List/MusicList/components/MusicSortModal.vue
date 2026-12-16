<template>
  <material-modal :show="show" teleport="#view" max-width="440px" min-width="340px" @close="handleClose" @after-enter="$refs.input.focus()">
    <main :class="$style.main">
      <header :class="$style.hero">
        <h2>{{ selectedNum > 0 ? $t('music_sort__title_multiple', { num: selectedNum }) : $t('music_sort__title', { name: musicInfo ? musicInfo.name : '' }) }}</h2>
      </header>
      <div :class="$style.body">
        <base-input
          ref="input"
          v-model="sortNum"
          :class="$style.input"
          type="number"
          :placeholder="$t('music_sort__input_tip')"
          @submit="handleSubmit" @blur="verify"
        />
      </div>
      <footer :class="$style.footer">
        <div :class="$style.btns">
          <button type="button" :class="$style.btnSecondary" @click="handleClose">{{ $t('btn_cancel') }}</button>
          <button type="button" :class="$style.btnPrimary" @click="handleSubmit">{{ $t('btn_confirm') }}</button>
        </div>
      </footer>
    </main>
  </material-modal>
</template>

<script>
export default {
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    musicInfo: {
      type: Object,
      default() {
        return {}
      },
    },
    selectedNum: {
      type: Number,
      default: 0,
    },
  },
  emits: ['update:show', 'confirm'],
  data() {
    return {
      sortNum: '',
    }
  },
  watch: {
    show(n) {
      if (n) {
        this.sortNum = ''
      }
    },
  },
  methods: {
    handleClose() {
      this.$emit('update:show', false)
    },
    verify() {
      let num = /^[1-9]\d*/.exec(this.sortNum)
      num = num ? parseInt(num[0]) : ''
      this.sortNum = num.toString()
      return num
    },
    handleSubmit() {
      let num = this.verify()
      if (this.sortNum == '') return
      this.handleClose()
      this.$emit('confirm', num)
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';
@import '@renderer/assets/styles/modal.less';

.main {
  .modal-main(340px, 440px);
  min-height: 0;
}

.hero {
  .modal-hero();

  h2 {
    .modal-title();
    font-size: 15px;
    word-break: break-all;
  }
}

.body {
  .modal-body();
}

.input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
}

.footer {
  .modal-footer();
}

.btns {
  .modal-btn-row();
}

.btnSecondary {
  .modal-btn-secondary();
  min-width: 82px;
}

.btnPrimary {
  .modal-btn-primary();
  min-width: 82px;
}
</style>
