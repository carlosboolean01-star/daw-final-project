import axios from 'axios';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);
const API_URL = 'http://localhost:4000/api';

let adminToken = '';
let userToken = '';
let userId = '';

interface TestResult {
  name: string;
  passed: boolean;
  details?: string;
}

const results: TestResult[] = [];

async function testSecurity() {
  console.log('🔐 Iniciando testes de segurança...\n');

  // 1. Registrar um usuário normal
  try {
    console.log('📝 1. Registrar usuário normal...');
    const register = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test User',
      email: `test${Date.now()}@test.com`,
      password: 'Test123456'
    });
    userId = register.data.user.id;
    console.log(`   ✅ Usuário criado: ${userId}\n`);
  } catch (error) {
    console.log('   ❌ Erro ao criar usuário\n');
  }

  // 2. Login como usuário normal
  try {
    console.log('🔑 2. Login como usuário normal...');
    const login = await axios.post(`${API_URL}/auth/login`, {
      email: 'teste@email.com',
      password: '12345678'
    });
    userToken = login.data.accessToken;
    console.log(`   ✅ Token obtido\n`);
  } catch (error) {
    console.log('   ❌ Erro no login\n');
  }

  // 3. Login como admin
  try {
    console.log('👑 3. Login como admin...');
    const login = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@daw.com',
      password: 'Admin123456'
    });
    adminToken = login.data.accessToken;
    console.log(`   ✅ Token admin obtido\n`);
  } catch (error) {
    console.log('   ❌ Erro no login admin\n');
  }

  // Testes

  // Teste 1: Acessar rota protegida sem token
  try {
    console.log('🧪 Teste 1: Acessar /todos sem token...');
    await axios.get(`${API_URL}/todos`);
    results.push({ name: 'Sem token deve ser bloqueado', passed: false, details: 'Acesso permitido sem token' });
  } catch (error: any) {
    if (error.response?.status === 401) {
      results.push({ name: 'Sem token deve ser bloqueado', passed: true });
      console.log('   ✅ Bloqueado corretamente (401)\n');
    } else {
      results.push({ name: 'Sem token deve ser bloqueado', passed: false, details: `Status: ${error.response?.status}` });
    }
  }

  // Teste 2: Acessar rota admin com token de usuário normal
  try {
    console.log('🧪 Teste 2: Acessar /admin/users com token de usuário normal...');
    await axios.get(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    results.push({ name: 'Rota admin bloqueada para usuário comum', passed: false, details: 'Acesso permitido' });
  } catch (error: any) {
    if (error.response?.status === 403) {
      results.push({ name: 'Rota admin bloqueada para usuário comum', passed: true });
      console.log('   ✅ Bloqueado corretamente (403)\n');
    } else {
      results.push({ name: 'Rota admin bloqueada para usuário comum', passed: false, details: `Status: ${error.response?.status}` });
    }
  }

  // Teste 3: Acessar rota admin com token admin
  try {
    console.log('🧪 Teste 3: Acessar /admin/users com token admin...');
    const response = await axios.get(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    if (response.status === 200) {
      results.push({ name: 'Admin acessa rota admin', passed: true });
      console.log(`   ✅ Acesso permitido (${response.data.users?.length || 0} usuários)\n`);
    }
  } catch (error: any) {
    results.push({ name: 'Admin acessa rota admin', passed: false, details: error.message });
    console.log(`   ❌ Erro: ${error.message}\n`);
  }

  // Teste 4: SQL Injection
  try {
    console.log('🧪 Teste 4: Tentativa de SQL Injection no login...');
    await axios.post(`${API_URL}/auth/login`, {
      email: "' OR '1'='1",
      password: "' OR '1'='1"
    });
    results.push({ name: 'SQL Injection deve ser bloqueada', passed: false, details: 'Injeção SQL funcionou' });
  } catch (error: any) {
    if (error.response?.status === 400 || error.response?.status === 401) {
      results.push({ name: 'SQL Injection deve ser bloqueada', passed: true });
      console.log('   ✅ Injeção SQL bloqueada\n');
    }
  }

  // Teste 5: Tentativa de acessar todo de outro usuário
  try {
    console.log('🧪 Teste 5: Tentar acessar todo de outro usuário...');
    // Primeiro, criar um todo como admin
    const createTodo = await axios.post(`${API_URL}/todos`,
      { title: 'Todo Admin', description: 'Teste de segurança' },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const todoId = createTodo.data.todo.id;

    // Tentar acessar com token de usuário normal
    try {
      await axios.get(`${API_URL}/todos/${todoId}`, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      results.push({ name: 'Não pode acessar todo de outro usuário', passed: false, details: 'Acesso permitido' });
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 404) {
        results.push({ name: 'Não pode acessar todo de outro usuário', passed: true });
        console.log('   ✅ Acesso negado a todo de outro usuário\n');
      }
    }
  } catch (error) {
    console.log('   ⚠️ Erro no teste 5\n');
  }

  // Teste 6: Força da senha
  try {
    console.log('🧪 Teste 6: Tentar registrar com senha fraca...');
    try {
      await axios.post(`${API_URL}/auth/register`, {
        name: 'Weak Password',
        email: `weak${Date.now()}@test.com`,
        password: '123'
      });
      results.push({ name: 'Senha fraca deve ser rejeitada', passed: false, details: 'Senha muito curta aceita' });
    } catch (error: any) {
      if (error.response?.status === 400) {
        results.push({ name: 'Senha fraca deve ser rejeitada', passed: true });
        console.log('   ✅ Senha fraca rejeitada\n');
      }
    }
  } catch (error) {
    console.log('   ⚠️ Erro no teste 6\n');
  }

  // Teste 7: Rate Limiting
  try {
    console.log('🧪 Teste 7: Testar Rate Limiting (muitas requisições)...');
    let rateLimitTriggered = false;
    for (let i = 0; i < 20; i++) {
      try {
        await axios.get(`${API_URL}/health`);
      } catch (error: any) {
        if (error.response?.status === 429) {
          rateLimitTriggered = true;
          break;
        }
      }
    }
    if (rateLimitTriggered) {
      results.push({ name: 'Rate Limiting funcionando', passed: true });
      console.log('   ✅ Rate Limiting ativado\n');
    } else {
      results.push({ name: 'Rate Limiting funcionando', passed: false, details: 'Não atingiu limite' });
    }
  } catch (error) {
    console.log('   ⚠️ Erro no teste 7\n');
  }

  // Teste 8: XSS Prevention
  try {
    console.log('🧪 Teste 8: Tentativa de XSS no cadastro...');
    try {
      await axios.post(`${API_URL}/auth/register`, {
        name: '<script>alert("XSS")</script>',
        email: `xss${Date.now()}@test.com`,
        password: 'Xss123456'
      });
      results.push({ name: 'XSS deve ser prevenido', passed: false, details: 'Script executado' });
    } catch (error: any) {
      results.push({ name: 'XSS deve ser prevenido', passed: true });
      console.log('   ✅ XSS prevenido\n');
    }
  } catch (error) {
    console.log('   ⚠️ Erro no teste 8\n');
  }

  // Resumo
  console.log('\n📊 RESULTADO DOS TESTES:');
  console.log('='.repeat(50));
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  results.forEach(r => {
    const status = r.passed ? '✅' : '❌';
    const details = r.details ? ` - ${r.details}` : '';
    console.log(`${status} ${r.name}${details}`);
  });

  console.log('='.repeat(50));
  console.log(`✅ Passou: ${passed}`);
  console.log(`❌ Falhou: ${failed}`);
  console.log(`📈 Total: ${results.length}`);
  console.log(`🎯 Taxa de sucesso: ${Math.round((passed/results.length)*100)}%\n`);

  if (failed > 0) {
    console.log('⚠️ ALGUNS TESTES FALHARAM! Revise a segurança.');
  } else {
    console.log('🎉 TODOS OS TESTES PASSARAM! Sistema seguro.');
  }
}

// Executar
testSecurity().catch(console.error);
