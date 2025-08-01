// ---------- NAV TOGGLE ----------
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');
navToggle?.addEventListener('click', () => {
  navToggle.classList.toggle('is-open');
  navMenu.classList.toggle('is-open');
});

// Close menu after clicking a link (mobile)
navMenu?.querySelectorAll('[data-nav]')?.forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('is-open');
    navMenu.classList.remove('is-open');
  });
});

// ---------- INTERSECTION OBSERVER (reveal on scroll) ----------
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // reveal once
    }
  });
},{threshold:0.15});

document.querySelectorAll('.observe').forEach(el => observer.observe(el));

// ---------- BACK TO TOP BUTTON ----------
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 600) {
    backToTop.classList.add('is-visible');
  } else {
    backToTop.classList.remove('is-visible');
  }
});
backToTop?.addEventListener('click', () => {
  window.scrollTo({top:0,behavior:'smooth'});
});

// ---------- FOOTER YEAR ----------
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------- CONTACT FORM VALIDATION AND SUBMISSION ----------
const contactForm = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');

function showError(inputId, message){
  const span = document.querySelector(`[data-error-for="${inputId}"]`);
  if(span) span.textContent = message;
}
function clearError(inputId){
  const span = document.querySelector(`[data-error-for="${inputId}"]`);
  if(span) span.textContent = '';
}

function validateEmail(email){
  return /[^@\s]+@[^@\s]+\.[^@\s]+/.test(email);
}

contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  let valid = true;
  const nombre = contactForm.nombre.value.trim();
  const email = contactForm.email.value.trim();
  const mensaje = contactForm.mensaje.value.trim();

  // Limpiar mensajes previos
  formMsg.textContent = '';
  formMsg.style.color = '';

  // Validaciones
  if(!nombre){valid=false;showError('nombre','Requerido.');} else {clearError('nombre');}
  if(!email){valid=false;showError('email','Requerido.');}
  else if(!validateEmail(email)){valid=false;showError('email','Email inválido.');} else {clearError('email');}
  if(!mensaje){valid=false;showError('mensaje','Requerido.');} else {clearError('mensaje');}

  if(!valid){
    formMsg.textContent = 'Revisa los campos marcados.';
    formMsg.style.color = '#ff7aa8'; // Color para errores
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true; // Deshabilita el botón para evitar múltiples envíos
  submitButton.textContent = 'Enviando...'; // Cambia el texto del botón

  const payload = {
    nombre: nombre,
    email: email,
    telefono: contactForm.telefono.value.trim(),
    asunto: contactForm.asunto.value.trim(),
    mensaje: mensaje,
    referencia: contactForm.referencia ? contactForm.referencia.value : '',
    servicios: Array.from(contactForm.querySelectorAll('input[name="svc"]:checked')).map(cb => cb.value)
  };

  console.log('Form payload', payload);

  try {
    const response = await fetch('http://localhost:3000/send-email', { // <-- ASEGÚRATE QUE ESTA URL COINCIDA CON TU PUERTO DE BACKEND
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (response.ok) {
      formMsg.textContent = data.message || '¡Mensaje enviado! Gracias por escribirnos.';
      formMsg.style.color = '#8dffb0'; // Color para éxito
      contactForm.reset(); // Limpia el formulario solo si el envío fue exitoso
      // Opcional: limpiar los mensajes de error de los campos
      document.querySelectorAll('.error').forEach(span => span.textContent = '');
    } else {
      formMsg.textContent = data.message || 'Hubo un error al enviar el mensaje. Inténtalo de nuevo más tarde.';
      formMsg.style.color = '#ff7aa8'; // Color para errores
    }
  } catch (error) {
    console.error('Error al enviar el formulario:', error);
    formMsg.textContent = 'Hubo un error de conexión. Asegúrate que el servidor está funcionando. Inténtalo de nuevo.';
    formMsg.style.color = '#ff7aa8'; // Color para errores
  } finally {
    submitButton.disabled = false; // Vuelve a habilitar el botón
    submitButton.textContent = 'Enviar Mensaje'; // Restaura el texto del botón
  }

  // Opcional: Guardar en localStorage como respaldo (la funcionalidad principal es el envío de email)
  try{
    const submissions = JSON.parse(localStorage.getItem('alchemaxSubmissions')||'[]');
    submissions.push({...payload,ts:Date.now()});
    localStorage.setItem('alchemaxSubmissions',JSON.stringify(submissions));
  }catch(err){console.warn('No se pudo guardar en localStorage',err);}
});

// ---------- CANVAS CIRCUIT BACKGROUND ----------
// Simple animated network of nodes + connections, with neon gradient lines.
(function circuitBG(){
  const canvas = document.getElementById('bg-circuit');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w,h,particles,lines;

  const cfg = {
    particleCount: 80,
    maxVelocity: .15,
    lineDist: 140,
    glowColor1: 'rgba(255,79,216,0.8)',
    glowColor2: 'rgba(166,74,255,0.8)'
  };

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize',resize);
  resize();

  function init(){
    particles = [];
    for(let i=0;i<cfg.particleCount;i++){
      particles.push({
        x:Math.random()*w,
        y:Math.random()*h,
        vx:(Math.random()-.5)*cfg.maxVelocity*2,
        vy:(Math.random()-.5)*cfg.maxVelocity*2,
        r:Math.random()*1.8+0.7
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,w,h);

    // draw connections
    for(let i=0;i<particles.length;i++){
      const p1 = particles[i];
      for(let j=i+1;j<particles.length;j++){
        const p2 = particles[j];
        const dx=p1.x-p2.x, dy=p1.y-p2.y; const dist=Math.sqrt(dx*dx+dy*dy);
        if(dist < cfg.lineDist){
          const alpha = 1 - dist/cfg.lineDist;
          const grad = ctx.createLinearGradient(p1.x,p1.y,p2.x,p2.y);
          grad.addColorStop(0,cfg.glowColor1);
          grad.addColorStop(1,cfg.glowColor2);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = alpha*0.6;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p1.x,p1.y);
          ctx.lineTo(p2.x,p2.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // draw particles
    for(const p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>w)p.vx*=-1;
      if(p.y<0||p.y>h)p.vy*=-1;
 ctx.fillStyle = cfg.glowColor1;
 ctx.beginPath();
 ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
 ctx.fill();
}

 requestAnimationFrame(step);
 }

 init();
 step();
})();