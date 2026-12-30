<script setup>
import { ref } from 'vue'
import { supabase } from './store'
const email = ref('')
const password = ref('')
const pesan = ref('')
async function masuk() {
  const { error } = await supabase.auth.signInWithPassword({ email: email.value, password: password.value })
  if (error) pesan.value = 'Email atau password salah, atau akun belum dikonfirmasi.'
}
</script>

<template>
  <form class="box" @submit.prevent="masuk">
    <h3>Login admin</h3>
    <p v-if="pesan" class="pesan">{{ pesan }}</p>
    <label>Email<input v-model="email" type="email" required></label>
    <label>Password<input v-model="password" type="password" required></label>
    <button>Masuk</button>
  </form>
</template>
