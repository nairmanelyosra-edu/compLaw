// script.js

/* ---------- Utilities ---------- */
const qs = sel => document.querySelector(sel);
const qsa = sel => document.querySelectorAll(sel);

/* ---------- Dark mode toggle (simple) ---------- */
function toggleLightMode(enable){
  if(enable) document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');
  localStorage.setItem('cl_light', enable ? '1' : '0');
}
document.addEventListener('DOMContentLoaded', ()=>{
  // restore light mode
  const light = localStorage.getItem('cl_light') === '1';
  toggleLightMode(light);

  // connect buttons if present
  const lm = qs('#toggle-lightmode');
  if(lm) lm.addEventListener('click', ()=> toggleLightMode(!document.documentElement.classList.contains('light')));
});

/* ---------- Auth (fake, local) ---------- */
// users stored in localStorage as JSON array under "cl_users"
// current user stored under "cl_user"
function getUsers(){ try{ return JSON.parse(localStorage.getItem('cl_users') || '[]'); }catch(e){ return []; } }
function saveUsers(arr){ localStorage.setItem('cl_users', JSON.stringify(arr)); }

function registerUser({name,email,password,role}){
  const users = getUsers();
  if(users.find(u=>u.email === email)) return {ok:false, msg:'الايميل مستخدم مسبقاً'};
  users.push({id:Date.now(), name, email, password, role});
  saveUsers(users);
  return {ok:true};
}

function loginUser({email,password}){
  const users = getUsers();
  const u = users.find(x => x.email===email && x.password===password);
  if(!u) return {ok:false, msg:'بيانات غير صحيحة'};
  localStorage.setItem('cl_user', JSON.stringify(u));
  return {ok:true, user:u};
}

function logout(){
  localStorage.removeItem('cl_user');
  window.location = 'index.html';
}

/* ---------- On login page ---------- */
if (window.location.pathname.endsWith('login.html') || window.location.pathname.endsWith('/login.html')) {
  document.addEventListener('DOMContentLoaded', ()=>{
    const form = qs('#login-form');
    form?.addEventListener('submit', (e)=>{
      e.preventDefault();
      const email = qs('#login-email').value.trim();
      const password = qs('#login-password').value.trim();
      const res = loginUser({email,password});
      const msg = qs('#login-msg');
      if(!res.ok){ msg.textContent = res.msg; msg.style.color='crimson'; return; }
      msg.textContent = 'تم تسجيل الدخول بنجاح';
      msg.style.color='var(--primary)';
      setTimeout(()=> location.href='dashboard.html', 800);
    });
  });
}

/* ---------- On register page ---------- */
if (window.location.pathname.endsWith('register.html')) {
  document.addEventListener('DOMContentLoaded', ()=>{
    const form = qs('#register-form');
    form?.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = qs('#reg-name').value.trim();
      const email = qs('#reg-email').value.trim();
      const password = qs('#reg-password').value.trim();
      const role = qs('#reg-role').value;
      const res = registerUser({name,email,password,role});
      const msg = qs('#register-msg');
      if(!res.ok){ msg.textContent = res.msg; msg.style.color='crimson'; return; }
      msg.textContent = 'تم إنشاء الحساب! يمكنك الآن تسجيل الدخول.';
      msg.style.color='var(--primary)';
      setTimeout(()=> window.location='login.html', 900);
    });
  });
}

/* ---------- Contact form (local save) ---------- */
if (window.location.pathname.endsWith('contact.html')) {
  document.addEventListener('DOMContentLoaded', ()=>{
    const form = qs('#contact-form');
    form?.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = qs('#contact-name').value.trim();
      const email = qs('#contact-email').value.trim();
      const msg = qs('#contact-message').value.trim();
      let inbox = JSON.parse(localStorage.getItem('cl_inbox') || '[]');
      inbox.push({id:Date.now(), name, email, msg});
      localStorage.setItem('cl_inbox', JSON.stringify(inbox));
      alert('تم إرسال رسالتك — ستتلقى ردًا عبر بريدك');
      form.reset();
    });
  });
}/* ---------- Dashboard population ---------- */
if (window.location.pathname.endsWith('dashboard.html')) {
  document.addEventListener('DOMContentLoaded', ()=>{
    // require login
    const me = JSON.parse(localStorage.getItem('cl_user') || 'null');
    if(!me){ window.location='login.html'; return; }

    qs('#dash-username').textContent = me.name || me.email;
    qs('#dash-role').textContent = me.role || 'مستخدم';

    // sample data (if none in storage)
    const defaultAcc = [
      {id:1,name:'أحمد بن زياد',email:'acc1@example.com',phone:'+213671234567'},
      {id:2,name:'فاطمة شرقي',email:'acc2@example.com',phone:'+213661234567'}
    ];
    const defaultLaw = [
      {id:1,name:'محامي علي',email:'law1@example.com',speciality:'تجاري'},
      {id:2,name:'محامية سلمى',email:'law2@example.com',speciality:'عمالي'}
    ];
    const defaultServ = [
      {id:1,title:'تأسيس شركة',desc:'مرافقة قانونية ومحاسبية'},
      {id:2,title:'محاسبة دورية',desc:'متابعة دفاتر ومحاسب عام'}
    ];

    if(!localStorage.getItem('cl_accountants')) localStorage.setItem('cl_accountants', JSON.stringify(defaultAcc));
    if(!localStorage.getItem('cl_lawyers')) localStorage.setItem('cl_lawyers', JSON.stringify(defaultLaw));
    if(!localStorage.getItem('cl_services')) localStorage.setItem('cl_services', JSON.stringify(defaultServ));

    const accs = JSON.parse(localStorage.getItem('cl_accountants'));
    const laws = JSON.parse(localStorage.getItem('cl_lawyers'));
    const servs = JSON.parse(localStorage.getItem('cl_services'));

    // render tables
    const tbodyAcc = qs('#tbl-acc tbody');
    accs.forEach(a=>{
      const tr = document.createElement('tr');
      tr.innerHTML = <td>${a.name}</td><td>${a.email}</td><td>${a.phone}</td>;
      tbodyAcc.appendChild(tr);
    });

    const tbodyLaw = qs('#tbl-law tbody');
    laws.forEach(l=>{
      const tr = document.createElement('tr');
      tr.innerHTML = <td>${l.name}</td><td>${l.email}</td><td>${l.speciality}</td>;
      tbodyLaw.appendChild(tr);
    });

    const tbodyServ = qs('#tbl-serv tbody');
    servs.forEach(s=>{
      const tr = document.createElement('tr');
      tr.innerHTML = <td>${s.title}</td><td>${s.desc}</td>;
      tbodyServ.appendChild(tr);
    });

    // logout btn
    qs('#btn-logout')?.addEventListener('click', ()=>{
      logout();
    });
  });
}