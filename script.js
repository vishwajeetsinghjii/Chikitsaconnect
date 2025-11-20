 // ---------------------- Sample data ----------------------
    const samplePatients = [
      {id:1,name:'Harnoor Kaur',age:42,condition:'Hypertension'},
      {id:2,name:'Yuvraj Singh',age:31,condition:'Diabetes'},
      {id:3,name:'Preeto Kaur',age:29,condition:'Chest pain'},
      {id:4,name:'Jaswant Rana',age:55,condition:'Follow-up'}
    ];

    const sampleAppointments = [
      {id:101,patientId:1,time:'2025-09-08 09:30',type:'video',notes:'Review BP meds',status:'upcoming'},
      {id:102,patientId:3,time:'2025-09-08 10:10',type:'inperson',notes:'Chest pain evaluation',status:'upcoming'},
      {id:103,patientId:2,time:'2025-09-08 11:00',type:'video',notes:'Routine check',status:'upcoming'},
      {id:104,patientId:4,time:'2025-09-09 09:00',type:'video',notes:'Post-op follow-up',status:'scheduled'}
    ];

    const sampleMessages = [
      {id:201,from:'Harnoor Kaur',text:'Can I reschedule to 10:30?',time:'2h'},
      {id:202,from:'Yuvraj Singh',text:'Prescription refill needed',time:'6h'}
    ];

    // ---------------------- Auth & routing ----------------------
    const AUTH_CODE = 'doctor123'; // demo code — replace with real backend logic in production

    function showView(view){
      document.querySelectorAll('[id^="view-"]').forEach(el=>el.style.display='none');
      document.getElementById('view-'+view).style.display='block';
      document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active', b.dataset.view===view));
    }

    // Navigation clicks
    document.querySelectorAll('.nav button[data-view]').forEach(b=>b.addEventListener('click',()=>{
      showView(b.dataset.view);
    }));

    document.getElementById('logout').addEventListener('click',()=>{
      localStorage.removeItem('tm_doctor_token');
      location.reload();
    });

    // simple login
    function login(code){
      if(!code) return alert('Enter doctor code');
      if(code===AUTH_CODE){
        localStorage.setItem('tm_doctor_token','1');
        document.getElementById('loginModal').style.display='none';
        initApp();
      } else {
        alert('Invalid code. Contact admin.');
      }
    }

    document.getElementById('loginBtn').addEventListener('click',()=>{
      login(document.getElementById('docCode').value.trim());
    });
    document.getElementById('tryDemo').addEventListener('click',()=>{ login(AUTH_CODE); });

    if(localStorage.getItem('tm_doctor_token')){
      document.getElementById('loginModal').style.display='none';
      initApp();
    }

    // ---------------------- UI population ----------------------
    function initApp(){
      populateCounts();
      populateAppointmentsTable();
      populateAllAppointments();
      populatePatients();
      populateMessages();
      populateProfile();
    }

    function populateCounts(){
      document.getElementById('countApps').innerText = sampleAppointments.filter(a=>a.status==='upcoming').length;
      document.getElementById('countMsgs').innerText = sampleMessages.length;
      document.getElementById('countPatients').innerText = samplePatients.length;
    }

    function patientById(id){return samplePatients.find(p=>p.id===id) || {name:'Unknown'} }

    function populateAppointmentsTable(){
      const tbody = document.querySelector('#appointmentsTable tbody'); tbody.innerHTML='';
      sampleAppointments.filter(a=>a.status==='upcoming').forEach(a=>{
        const p = patientById(a.patientId);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p.name}<div style="font-size:12px;color:var(--muted)">${p.age} yrs · ${p.condition}</div></td>
          <td>${a.time}</td>
          <td><span class="pill ${a.type==='video'?'video':'inperson'}">${a.type}</span></td>
          <td style="color:var(--muted)">${a.notes}</td>
          <td style="text-align:right"><button class="small-btn" onclick="startConsult(${a.id})">Start</button> <button class="small-btn" onclick="markDone(${a.id})">Done</button></td>`;
        tbody.appendChild(tr);
      })
    }

    function populateAllAppointments(){
      const tbody = document.querySelector('#allAppointmentsTable tbody'); tbody.innerHTML='';
      sampleAppointments.forEach(a=>{
        const p = patientById(a.patientId);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p.name}</td><td>${a.time}</td><td>${a.type}</td><td>${a.status}</td>
          <td style="text-align:right"><button class="small-btn" onclick="markDone(${a.id})">Mark done</button></td>`;
        tbody.appendChild(tr);
      })
    }

    function populatePatients(){
      const wrap = document.getElementById('patientsList'); wrap.innerHTML='';
      samplePatients.forEach(p=>{
        const el = document.createElement('div'); el.className='msg-item';
        el.innerHTML = `<div class="avatar">${p.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div><div><div style="font-weight:700">${p.name}</div><div style="font-size:13px;color:var(--muted)">${p.condition} · ${p.age} yrs</div></div>`;
        wrap.appendChild(el);
      });

      // full list
      const allP = document.getElementById('allPatients'); allP.innerHTML='';
      samplePatients.forEach(p=>{ const d = document.createElement('div'); d.style.padding='10px'; d.style.borderBottom='1px solid #f1f5f9'; d.innerHTML=`<strong>${p.name}</strong><div style="color:var(--muted)">${p.condition} · ${p.age} yrs</div>`; allP.appendChild(d); });
    }

    function populateMessages(){
      const list = document.getElementById('messagesList'); list.innerHTML='';
      sampleMessages.forEach(m=>{
        const el = document.createElement('div'); el.className='msg-item';
        el.innerHTML = `<div class="avatar">${m.from.split(' ').map(s=>s[0]).slice(0,2).join('')}</div><div style="flex:1"><div style="font-weight:700">${m.from} <span style='font-size:12px;color:var(--muted);font-weight:600;margin-left:8px'>${m.time}</span></div><div style="color:var(--muted);font-size:13px">${m.text}</div></div>`;
        list.appendChild(el);
      });

      // all messages view
      const allM = document.getElementById('allMessages'); allM.innerHTML='';
      sampleMessages.forEach(m=>{ const d = document.createElement('div'); d.style.padding='10px'; d.style.borderBottom='1px solid #f1f5f9'; d.innerHTML=`<strong>${m.from}</strong> <div style='color:var(--muted)'>${m.text}</div>`; allM.appendChild(d); });
    }

    // ---------------------- Actions ----------------------
    function startConsult(appointmentId){
      const a = sampleAppointments.find(x=>x.id===appointmentId);
      if(!a) return alert('Appointment not found');
      alert(`Starting ${a.type} consultation with ${patientById(a.patientId).name}. (Demo — integrate with WebRTC or Zoom in production)`);
    }

    function markDone(appointmentId){
      const a = sampleAppointments.find(x=>x.id===appointmentId);
      if(!a) return;
      a.status = 'done';
      populateCounts(); populateAppointmentsTable(); populateAllAppointments();
    }

    document.getElementById('sendMsg').addEventListener('click',()=>{
      const txt = document.getElementById('msgText').value.trim(); if(!txt) return;
      sampleMessages.unshift({id:Date.now(),from:'Dr. Sanu',text:txt,time:'now'});
      document.getElementById('msgText').value=''; populateMessages(); populateCounts();
    });

    // profile
    function populateProfile(){
      document.getElementById('docName').value = 'Dr. Sanu Raj';
      document.getElementById('docSpec').value = 'Cardiologist';
      document.getElementById('docEmail').value = 'Sanu.Raj@telemed.example';
      document.getElementById('docPhone').value = '+91 98XXXXXXX';
      document.getElementById('docName').value = 'Dr. Sonakshi Sinha';
      document.getElementById('docSpec').value = 'Heart Specialist';
      document.getElementById('docEmail').value = 'Sonakshi.Sinha@telemed.example';
      document.getElementById('docPhone').value = '+91 98XXXXXXX';
      document.getElementById('docName').value = 'Dr.jaspal Singh ';
      document.getElementById('docSpec').value = 'Lungs Specialist';
      document.getElementById('docEmail').value = 'Jaspal.Singh@telemed.example';
      document.getElementById('docPhone').value = '+91 98XXXXXXX';
    }
    document.getElementById('saveProfile').addEventListener('click',()=>{ alert('Profile saved (demo)'); });

    // search
    document.getElementById('globalSearch').addEventListener('input',(e)=>{
      const q = e.target.value.toLowerCase();
      if(!q){ populateAppointmentsTable(); populatePatients(); populateMessages(); return; }
      // filter appointments
      const ft = sampleAppointments.filter(a=> patientById(a.patientId).name.toLowerCase().includes(q) || a.notes.toLowerCase().includes(q));
      const tbody = document.querySelector('#appointmentsTable tbody'); tbody.innerHTML='';
      ft.forEach(a=>{
        const p = patientById(a.patientId);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p.name}<div style="font-size:12px;color:var(--muted)">${p.age} yrs · ${p.condition}</div></td>
          <td>${a.time}</td>
          <td><span class="pill ${a.type==='video'?'video':'inperson'}">${a.type}</span></td>
          <td style="color:var(--muted)">${a.notes}</td>
          <td style="text-align:right"><button class="small-btn" onclick="startConsult(${a.id})">Start</button></td>`;
        tbody.appendChild(tr);
      })
      // patients
      const filteredP = samplePatients.filter(p=>p.name.toLowerCase().includes(q) || p.condition.toLowerCase().includes(q));
      const wrap = document.getElementById('patientsList'); wrap.innerHTML=''; filteredP.forEach(p=>{ const el = document.createElement('div'); el.className='msg-item'; el.innerHTML = `<div class="avatar">${p.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div><div><div style="font-weight:700">${p.name}</div><div style="font-size:13px;color:var(--muted)">${p.condition} · ${p.age} yrs</div></div>`; wrap.appendChild(el); });
      // messages
      const filteredM = sampleMessages.filter(m=>m.from.toLowerCase().includes(q) || m.text.toLowerCase().includes(q));
      const list = document.getElementById('messagesList'); list.innerHTML=''; filteredM.forEach(m=>{ const el = document.createElement('div'); el.className='msg-item'; el.innerHTML = `<div class="avatar">${m.from.split(' ').map(s=>s[0]).slice(0,2).join('')}</div><div style="flex:1"><div style="font-weight:700">${m.from} <span style='font-size:12px;color:var(--muted);font-weight:600;margin-left:8px'>${m.time}</span></div><div style="color:var(--muted);font-size:13px">${m.text}</div></div>`; list.appendChild(el); });
    });

    // expose functions for in-table buttons
    window.startConsult = startConsult;
    window.markDone = markDone;
    function changeLang() {
      let lang = document.getElementById("lang").value;

      if (lang === "en") {
        document.getElementById("title").innerText = "Welcome";
        document.getElementById("text").innerText = "This is a multi-language website.";
      }
      else if (lang === "hi") {
        document.getElementById("title").innerText = "स्वागत है";
        document.getElementById("text").innerText = "यह एक बहुभाषी वेबसाइट है।";
      }
      else if (lang === "pa") {
        document.getElementById("title").innerText = "ਜੀ ਆਇਆਂ ਨੂੰ";
        document.getElementById("text").innerText = "ਇਹ ਇੱਕ ਬਹੁਭਾਸ਼ੀ ਵੈਬਸਾਈਟ ਹੈ।";
      }
      else if (lang === "fr") {
        document.getElementById("title").innerText = "Bienvenue";
        document.getElementById("text").innerText = "Ceci est un site multilingue.";
      }
    }

    document.getElementById("lang").addEventListener("change", changeLang);
  
    const slider = document.getElementById('slider');
    const leftBtn = document.querySelector('.arrow-left');
    const rightBtn = document.querySelector('.arrow-right');

    let currentIndex = 0;
    const cardWidth = 270; // card width + margin
    const totalCards = slider.children.length;

    rightBtn.addEventListener('click', () => {
      if (currentIndex < totalCards - 1) {
        currentIndex++;
        slider.style.transform = `translateX(-${cardWidth * currentIndex}px)`;
      }
    });

    leftBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        slider.style.transform = `translateX(-${cardWidth * currentIndex}px)`;
      }
    });
  

  




