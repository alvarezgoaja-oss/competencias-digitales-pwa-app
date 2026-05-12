import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, MessageCircle, PenTool, Shield, Wrench,
  LogOut, Trophy, ArrowLeft, CheckCircle, Zap, Heart, 
  Rocket, Star, Award, Flame, Target
} from 'lucide-react';

// Colores por módulo
const coloresModulos = {
  informacion: { primary: '#3B82F6', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', light: 'from-blue-400 to-blue-600' },
  comunicacion: { primary: '#10B981', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', light: 'from-green-400 to-green-600' },
  creacion: { primary: '#F97316', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', light: 'from-orange-400 to-orange-600' },
  seguridad: { primary: '#EF4444', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', light: 'from-red-400 to-red-600' },
  resolucion: { primary: '#8B5CF6', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', light: 'from-purple-400 to-purple-600' }
};

// CONTENIDO MEJORADO - Más lecciones y ejercicios
const modulosData = {
  informacion: {
    titulo: '📚 Información Digital',
    descripcion: 'Aprende a buscar, evaluar y organizar información en internet',
    lecciones: [
      '🔍 Usa comillas para búsquedas exactas: "cambio climático"',
      '📊 Verifica fuente: autor, fecha y referencias',
      '🏛️ Dominios confiables: .edu, .gov, .org',
      '📑 Usa operadores: site:, filetype:, - (excluir)'
    ],
    ejercicios: [
      { pregunta: '¿Qué debes verificar ANTES de compartir una noticia?', opciones: ['Fuente y fecha', 'Número de likes', 'Título llamativo', 'Comentarios'], correcta: 0, explicacion: 'Siempre verifica la fuente original y la fecha de publicación.' },
      { pregunta: '¿Qué significa el candado 🔒 en un sitio web?', opciones: ['Conexión segura', 'Es gratis', 'Tiene virus', 'Es falso'], correcta: 0, explicacion: 'El candado indica conexión encriptada y segura.' },
      { pregunta: '¿Qué dominio es MÁS confiable para información académica?', opciones: ['.com', '.net', '.edu', '.org'], correcta: 2, explicacion: '.edu es exclusivo de instituciones educativas acreditadas.' },
      { pregunta: '¿Qué significa "site:" en Google?', opciones: ['Buscar imágenes', 'Buscar en un sitio específico', 'Traducir página', 'Ver videos'], correcta: 1, explicacion: 'Ejemplo: site:who.int busca solo en ese dominio.' }
    ]
  },
  comunicacion: {
    titulo: '💬 Comunicación Digital',
    descripcion: 'Comunícate con respeto y colabora en línea',
    lecciones: [
      '📝 Netiqueta: normas de comportamiento respetuoso',
      '🔊 No escribas en MAYÚSCULAS (equivale a gritar)',
      '🤝 Piensa antes de publicar: todo queda registrado',
      '💬 Usa emojis con moderación en contextos profesionales'
    ],
    ejercicios: [
      { pregunta: '¿Qué es la "netiqueta"?', opciones: ['Un virus', 'Normas de comportamiento en internet', 'Un programa', 'Una red social'], correcta: 1, explicacion: 'Son las reglas de comportamiento respetuoso en línea.' },
      { pregunta: '¿Qué hacer con un mensaje ofensivo de un desconocido?', opciones: ['Responder con insultos', 'Ignorar y bloquear', 'Reenviar a todos', 'Publicarlo'], correcta: 1, explicacion: 'No alimentes el conflicto. Bloquea y reporta.' },
      { pregunta: '¿Qué significa escribir en MAYÚSCULAS?', opciones: ['Énfasis normal', 'Que estás gritando', 'Que susurras', 'Error tipográfico'], correcta: 1, explicacion: 'Las mayúsculas se interpretan como gritos en internet.' },
      { pregunta: '¿Qué es una buena práctica al enviar un correo profesional?', opciones: ['Usar mayúsculas', 'Asunto claro y conciso', 'Sin saludo', 'Emojis excesivos'], correcta: 1, explicacion: 'El asunto debe resumir el contenido del correo.' }
    ]
  },
  creacion: {
    titulo: '✨ Creación de Contenido',
    descripcion: 'Crea contenido digital atractivo y profesional',
    lecciones: [
      '🎨 Herramientas gratis: Canva (diseño), CapCut (video)',
      '📜 Licencias Creative Commons: aprende a compartir legalmente',
      '📸 Formatos web: JPEG, PNG, WebP, MP4',
      '🎬 Crea contenido educativo: infografías, videos cortos'
    ],
    ejercicios: [
      { pregunta: '¿Mejor herramienta GRATIS para diseño gráfico?', opciones: ['Excel', 'Canva', 'Word', 'Bloc de notas'], correcta: 1, explicacion: 'Canva es gratuito, fácil y profesional para diseño.' },
      { pregunta: '¿Qué licencia solo pide dar crédito al autor?', opciones: ['Copyright', 'CC BY', 'Privada', 'Dominio público'], correcta: 1, explicacion: 'CC BY (Creative Commons Atribución) solo pide reconocimiento.' },
      { pregunta: '¿Mejor formato de imagen para web (calidad/peso)?', opciones: ['BMP', 'TIFF', 'WebP', 'PSD'], correcta: 2, explicacion: 'WebP ofrece buena calidad con peso ligero.' },
      { pregunta: '¿Qué herramienta usas para editar videos cortos?', opciones: ['Excel', 'CapCut', 'Word', 'PowerPoint'], correcta: 1, explicacion: 'CapCut es ideal para Reels, TikTok y shorts.' }
    ]
  },
  seguridad: {
    titulo: '🛡️ Seguridad Digital',
    descripcion: 'Protege tus dispositivos, datos y privacidad',
    lecciones: [
      '🔐 Contraseñas seguras: 12+ caracteres, mayúsculas, números, símbolos',
      '🎣 Phishing: no abras enlaces sospechosos ni descargues archivos',
      '📱 Activa la autenticación de dos factores (2FA)',
      '🔄 Mantén actualizado tu sistema operativo'
    ],
    ejercicios: [
      { pregunta: '¿Cuál es una CONTRASEÑA SEGURA?', opciones: ['123456', 'contraseña', 'MiPerro$Firulais2025', 'admin123'], correcta: 2, explicacion: 'Es larga, combina mayúsculas, minúsculas, números y símbolos.' },
      { pregunta: 'Recibes un correo del "banco" pidiendo tu clave. ¿Qué haces?', opciones: ['Responder', 'Llamar al número del correo', 'Contactar al banco por canales oficiales', 'Reenviar'], correcta: 2, explicacion: 'Los bancos NUNCA piden claves por correo. Es phishing.' },
      { pregunta: '¿Qué es la autenticación de dos factores (2FA)?', opciones: ['Dos contraseñas iguales', 'Una capa extra de seguridad', 'Un antivirus', 'Un firewall'], correcta: 1, explicacion: '2FA requiere algo que sabes (contraseña) y algo que tienes (código del móvil).' },
      { pregunta: '¿Qué significa "https" en una URL?', opciones: ['Conexión insegura', 'Conexión segura encriptada', 'Página lenta', 'Sitio falso'], correcta: 1, explicacion: 'La "s" significa secure (seguro).' }
    ]
  },
  resolucion: {
    titulo: '🔧 Resolución de Problemas',
    descripcion: 'Soluciona problemas técnicos comunes paso a paso',
    lecciones: [
      '📶 Problemas de conexión: reinicia router y dispositivo',
      '💻 PC lenta: cierra programas no usados y reinicia',
      '🔄 Mantén actualizado tu software y controladores',
      '🗑️ Limpia archivos temporales y caché regularmente'
    ],
    ejercicios: [
      { pregunta: 'Primera acción si una web NO CARGA', opciones: ['Comprar PC nueva', 'Revisar conexión a internet', 'Formatear disco', 'Llamar técnico'], correcta: 1, explicacion: 'Lo más común es un fallo de conexión. Verifica Wi-Fi.' },
      { pregunta: '¿Qué significa "actualizar software"?', opciones: ['Borrar programa', 'Instalar última versión', 'Comprar licencia nueva', 'Desinstalar'], correcta: 1, explicacion: 'Actualizar trae mejoras de seguridad y funciones nuevas.' },
      { pregunta: 'PC muy lenta. ¿Qué haces?', opciones: ['Golpearla', 'Cerrar programas y reiniciar', 'Comprar nueva', 'Ignorar'], correcta: 1, explicacion: 'Cierra programas en segundo plano y reinicia para liberar memoria.' },
      { pregunta: '¿Qué hacer si un programa no responde?', opciones: ['Esperar horas', 'Forzar cierre (Ctrl+Alt+Supr)', 'Apagar monitor', 'Desenchufar PC'], correcta: 1, explicacion: 'Usa el Administrador de tareas para finalizar la tarea.' }
    ]
  }
};

// Componente Login (NO MODIFICADO - IGUAL QUE ANTES)
function Auth({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        const res = await signInWithEmailAndPassword(auth, email, password);
        setUser(res.user);
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'usuarios', res.user.uid), {
          email, nombre: nombre || email.split('@')[0],
          progreso: { informacion: 0, comunicacion: 0, creacion: 0, seguridad: 0, resolucion: 0 },
          puntos: 0,
          fechaRegistro: new Date().toISOString()
        });
        setUser(res.user);
      }
    } catch (err) { setError(err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Rocket className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800">{isLogin ? 'Bienvenido' : 'Crear Cuenta'}</h2>
          <p className="text-gray-500 mt-1">{isLogin ? 'Inicia sesión para continuar' : 'Comienza tu aprendizaje hoy'}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input type="text" placeholder="Tu nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
          )}
          <input type="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" required />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold hover:opacity-90 transition">
            {loading ? 'Cargando...' : (isLogin ? 'Ingresar' : 'Registrarse')}
          </button>
        </form>
        <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-4 text-purple-600 hover:text-purple-700 font-medium">
          {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </motion.div>
    </div>
  );
}

// Componente de Ejercicio mejorado (con opciones múltiples)
function EjercicioItem({ ejercicio, indice, onRespuesta, intentos, setIntentos, puntosRestados, setPuntosRestados }) {
  const [seleccion, setSeleccion] = useState(null);
  const [mostrar, setMostrar] = useState(false);
  const [msg, setMsg] = useState(null);
  const intentosActuales = intentos[indice] || 0;

  const verificar = () => {
    if (seleccion === null) { setMsg({ type: 'error', text: '⚠️ Selecciona una opción' }); return; }
    const esCorrecta = seleccion === ejercicio.correcta;
    if (esCorrecta) {
      setMsg({ type: 'success', text: `✅ ¡Correcto! +25 puntos. ${ejercicio.explicacion}` });
      setMostrar(true);
      onRespuesta(true, 25);
    } else {
      const nuevos = intentosActuales + 1;
      setIntentos(prev => ({ ...prev, [indice]: nuevos }));
      if (nuevos >= 3) {
        setMsg({ type: 'info', text: `❌ Respuesta correcta: "${ejercicio.opciones[ejercicio.correcta]}". ${ejercicio.explicacion}` });
        setMostrar(true);
        onRespuesta(false, -10);
        setPuntosRestados(prev => ({ ...prev, [indice]: true }));
      } else {
        setMsg({ type: 'error', text: `❌ Incorrecto. Te quedan ${3 - nuevos} intento(s)` });
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-5 mb-4 border border-gray-100">
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${intentosActuales >= 3 ? 'bg-red-500' : 'bg-blue-500'}`}>
          {indice + 1}
        </div>
        <p className="font-semibold text-gray-800 flex-1">{ejercicio.pregunta}</p>
      </div>
      <div className="space-y-2 mb-3">
        {ejercicio.opciones.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => !mostrar && setSeleccion(idx)}
            disabled={mostrar}
            className={`w-full text-left p-3 rounded-lg border-2 transition-all ${seleccion === idx ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
          >
            <span className="font-semibold">{String.fromCharCode(65+idx)}.</span> {opt}
          </button>
        ))}
      </div>
      {msg && (
        <div className={`p-3 rounded-lg mb-3 text-sm ${msg.type === 'success' ? 'bg-green-100 text-green-800' : msg.type === 'error' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
          {msg.text}
        </div>
      )}
      {!mostrar && (
        <button onClick={verificar} className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:opacity-90 transition">
          Verificar respuesta
        </button>
      )}
    </div>
  );
}

// Dashboard mejorado (solo mejora contenidos, estructura igual)
function Dashboard({ user, setUser }) {
  const [progreso, setProgreso] = useState({ informacion: 0, comunicacion: 0, creacion: 0, seguridad: 0, resolucion: 0 });
  const [puntos, setPuntos] = useState(0);
  const [moduloActual, setModuloActual] = useState(null);
  const [intentos, setIntentos] = useState({});
  const [puntosRestados, setPuntosRestados] = useState({});
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      if (user) {
        const ref = doc(db, 'usuarios', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setProgreso(data.progreso || progreso);
          setPuntos(data.puntos || 0);
          setNombre(data.nombre || user.email?.split('@')[0]);
        }
        setLoading(false);
      }
    };
    cargar();
  }, [user]);

  const manejarRespuesta = async (correcta, delta) => {
    const nuevosPuntos = Math.max(0, puntos + delta);
    setPuntos(nuevosPuntos);
    if (correcta && moduloActual) {
      const ejerciciosCount = modulosData[moduloActual].ejercicios.length;
      const completados = Object.keys(intentos).filter(k => intentos[k] >= 3 || puntosRestados[k] !== undefined).length;
      const nuevo = Math.min(100, (completados / ejerciciosCount) * 100);
      const nuevoProgreso = { ...progreso, [moduloActual]: nuevo };
      setProgreso(nuevoProgreso);
      await updateDoc(doc(db, 'usuarios', user.uid), { progreso: nuevoProgreso, puntos: nuevosPuntos });
    } else {
      await updateDoc(doc(db, 'usuarios', user.uid), { puntos: nuevosPuntos });
    }
  };

  const progresoTotal = Math.round(Object.values(progreso).reduce((a,b) => a+b,0)/5);

  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl">Cargando...</div>;
  }

  // Vista de módulo seleccionado
  if (moduloActual) {
    const contenido = modulosData[moduloActual];
    const colores = coloresModulos[moduloActual];
    return (
      <div className={`min-h-screen ${colores.bg}`}>
        <div className="sticky top-0 bg-white/95 backdrop-blur shadow-md p-4 flex justify-between items-center z-10">
          <button onClick={() => { setModuloActual(null); setIntentos({}); setPuntosRestados({}); }} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition">
            <ArrowLeft className="w-5 h-5" /> Volver al inicio
          </button>
          <div className="flex items-center gap-4">
            <div className="bg-yellow-50 px-4 py-2 rounded-full shadow-sm">
              <Trophy className="w-4 h-4 inline text-yellow-500 mr-1" />
              <span className="font-bold text-gray-800">{puntos}</span>
            </div>
            <button onClick={() => signOut(auth).then(() => setUser(null))} className="text-red-500 hover:text-red-700 transition">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto p-6">
          <div className={`bg-gradient-to-r ${colores.light} rounded-2xl p-6 text-white mb-6 shadow-lg`}>
            <h2 className="text-2xl font-bold">{contenido.titulo}</h2>
            <p className="opacity-90 mt-1">{contenido.descripcion}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {contenido.lecciones.map((lec, i) => (
                <span key={i} className="bg-white/20 px-3 py-1 rounded-full text-sm">📖 {lec}</span>
              ))}
            </div>
          </div>
          <h3 className="font-bold text-gray-800 text-lg mb-3 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" /> Ejercicios prácticos
          </h3>
          {contenido.ejercicios.map((ej, idx) => (
            <EjercicioItem
              key={idx}
              ejercicio={ej}
              indice={idx}
              onRespuesta={manejarRespuesta}
              intentos={intentos}
              setIntentos={setIntentos}
              puntosRestados={puntosRestados}
              setPuntosRestados={setPuntosRestados}
            />
          ))}
        </div>
      </div>
    );
  }

  // Dashboard principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center shadow-md">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">DigiSkills</h1>
              <p className="text-xs text-gray-500">{progresoTotal}% completado</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-yellow-50 px-4 py-2 rounded-full shadow-sm">
              <Trophy className="w-4 h-4 inline text-yellow-500 mr-1" />
              <span className="font-bold text-gray-800">{puntos}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-700">{nombre}</p>
                <p className="text-xs text-gray-400">Aprendiz</p>
              </div>
              <button onClick={() => signOut(auth).then(() => setUser(null))} className="text-red-500 hover:text-red-700 transition">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Hero con bienvenida */}
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-8 text-white mb-6 shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-bold mb-2">¡Hola, {nombre}! 👋</h2>
              <p className="opacity-90">Estás a {100 - progresoTotal}% de completar todos los módulos</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
                <Flame className="w-5 h-5 mx-auto mb-1" />
                <span className="font-bold">Racha {Math.floor(puntos/100)}</span>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
                <Award className="w-5 h-5 mx-auto mb-1" />
                <span className="font-bold">{Math.floor(puntos/500) + 1} 🏆</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progreso general */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-gray-700">🚀 Progreso general</span>
            <span className="text-2xl font-bold text-purple-600">{progresoTotal}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progresoTotal}%` }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full"
            />
          </div>
        </div>

        {/* Mensaje motivacional */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-3 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <span className="text-sm font-medium text-gray-700">¡Cada ejercicio te acerca a la meta! Completa los 5 módulos.</span>
          </div>
          <Target className="w-5 h-5 text-purple-500" />
        </div>

        {/* Módulos */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Object.keys(coloresModulos).map((id) => {
            const col = coloresModulos[id];
            const cont = modulosData[id];
            const Icono = { informacion: BookOpen, comunicacion: MessageCircle, creacion: PenTool, seguridad: Shield, resolucion: Wrench }[id];
            const progresoModulo = progreso[id];
            return (
              <motion.div
                key={id}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setModuloActual(id)}
                className={`bg-white rounded-xl p-5 border-2 ${col.border} shadow-md hover:shadow-xl cursor-pointer transition-all`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md`} style={{ backgroundColor: col.primary }}>
                    <Icono className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`font-bold ${col.text}`}>{cont.titulo}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{cont.descripcion}</p>
                    <div className="mt-3 flex justify-between items-center">
                      <div className="flex-1 mr-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progresoModulo}%` }}
                            className={`h-2 rounded-full transition-all`}
                            style={{ backgroundColor: col.primary }}
                          />
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-gray-600">{Math.round(progresoModulo)}%</span>
                    </div>
                    {progresoModulo === 100 && (
                      <div className="mt-2 text-green-600 text-xs flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> ¡Completado! 🎉
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsub;
  }, []);
  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center"><div className="text-white text-xl animate-pulse">Cargando...</div></div>;
  }
  return user ? <Dashboard user={user} setUser={setUser} /> : <Auth setUser={setUser} />;
}

export default App;