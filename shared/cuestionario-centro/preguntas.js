/* Preguntas del cuestionario (versión 2, administrativa). */
const CUESTIONARIO = {
 "bloques": [
  {
   "n": "1",
   "titulo": "Lo general",
   "sub": "Quién responde y el negocio"
  },
  {
   "n": "2",
   "titulo": "Cómo trabajan hoy",
   "sub": "Herramientas, citas, clientes y caja"
  },
  {
   "n": "3",
   "titulo": "Operación",
   "sub": "Proveedores, compras y personal"
  },
  {
   "n": "4",
   "titulo": "El sistema",
   "sub": "Usuarios, reportes y prioridades"
  }
 ],
 "secciones": [
  {
   "n": 1,
   "bloque": "1",
   "titulo": "Sobre quien responde",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "1.1",
     "tipo": "checks",
     "texto": "¿Cuál es su papel en el negocio?",
     "opciones": [
      "Socio(a) / dueño(a)",
      "Dirección",
      "Administración",
      "Personal técnico",
      "Recepción",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "1.2",
     "tipo": "checks",
     "texto": "¿Cuántos días a la semana está en el local?",
     "opciones": [
      "Todos los días",
      "3 o 4 días",
      "1 o 2 días",
      "Lo veo a distancia"
     ],
     "una": true
    },
    {
     "id": "1.3",
     "tipo": "box",
     "texto": "¿De qué partes del negocio se encarga usted directamente?",
     "lineas": 2
    },
    {
     "id": "1.4",
     "tipo": "checks",
     "texto": "Si nos surge una duda sobre sus respuestas, ¿cómo prefiere que le contactemos?",
     "opciones": [
      "WhatsApp",
      "Llamada",
      "Correo",
      "En persona"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 2,
   "bloque": "1",
   "titulo": "El negocio en general",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "2.1",
     "tipo": "line",
     "texto": "Nombre comercial del negocio"
    },
    {
     "id": "2.2",
     "tipo": "line",
     "texto": "Ciudad y colonia"
    },
    {
     "id": "2.3",
     "tipo": "checks",
     "texto": "¿En qué etapa está el negocio?",
     "opciones": [
      "Ya está operando",
      "Está por abrir",
      "En cambio de local o remodelación"
     ],
     "una": true
    },
    {
     "id": "2.4",
     "tipo": "line",
     "texto": "¿Desde cuándo opera, o cuándo planean abrir?"
    },
    {
     "id": "2.5",
     "tipo": "pair",
     "texto": "¿Cuántas sucursales tienen?",
     "campos": [
      "Hoy",
      "En los próximos 2 años"
     ]
    },
    {
     "id": "2.6",
     "tipo": "table",
     "texto": "Días y horario de atención",
     "columnas": [
      "Días",
      "Abre",
      "Cierra"
     ],
     "filas": [
      "Lunes a viernes",
      "Sábado",
      "Domingo"
     ]
    },
    {
     "id": "2.7",
     "tipo": "pair",
     "texto": "¿Cuántas personas trabajan en el negocio, contándolos a ustedes?",
     "campos": [
      "Personas"
     ]
    },
    {
     "id": "2.8",
     "tipo": "pair",
     "texto": "¿Cuántos clientes atienden en un día…?",
     "campos": [
      "Tranquilo",
      "Normal",
      "Lleno"
     ]
    },
    {
     "id": "2.9",
     "tipo": "pair",
     "texto": "¿Cuántos servicios distintos venden?",
     "campos": [
      "Servicios"
     ]
    },
    {
     "id": "2.10",
     "tipo": "checks",
     "texto": "¿Sus precios son…?",
     "opciones": [
      "Fijos, de una lista",
      "Distintos según el cliente o convenio",
      "Con descuentos o promociones",
      "Con paquetes"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 3,
   "bloque": "2",
   "titulo": "Herramientas que usan hoy",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "3.1",
     "tipo": "checks",
     "texto": "Hoy, ¿con qué llevan el negocio? Marquen todo lo que usen.",
     "opciones": [
      "Libreta o agenda en papel",
      "Excel u hojas de cálculo",
      "WhatsApp",
      "Agenda digital (Google Calendar u otra)",
      "Programa de facturación",
      "Programa de contabilidad",
      "Un sistema de gestión:",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "3.2",
     "tipo": "box",
     "texto": "¿Qué programas o apps les gustaría que el sistema reemplace o con cuáles debería convivir?",
     "lineas": 2
    },
    {
     "id": "3.3",
     "tipo": "line",
     "texto": "¿Cuántas computadoras hay en el local y en qué áreas?"
    },
    {
     "id": "3.4",
     "tipo": "checks",
     "texto": "El internet del local es…",
     "opciones": [
      "Estable",
      "A veces falla",
      "Falla seguido"
     ],
     "una": true
    },
    {
     "id": "3.5",
     "tipo": "box",
     "texto": "¿Dónde se pierde más tiempo hoy por hacer las cosas a mano?",
     "lineas": 3
    }
   ]
  },
  {
   "n": 4,
   "bloque": "2",
   "titulo": "Citas y atención al cliente",
   "ambos": false,
   "nota": null,
   "preguntas": [
    {
     "id": "4.1",
     "tipo": "checks",
     "texto": "¿Cómo llegan las citas? Marquen todas.",
     "opciones": [
      "Llamada",
      "WhatsApp",
      "Las agenda quien les envía al cliente",
      "Redes sociales",
      "Llegan sin cita",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "4.2",
     "tipo": "line",
     "texto": "¿Quién agenda y dónde lo anota?"
    },
    {
     "id": "4.3",
     "tipo": "pair",
     "texto": "De cada 10 clientes, ¿cuántos llegan sin cita?",
     "campos": [
      "Clientes"
     ]
    },
    {
     "id": "4.4",
     "tipo": "checks",
     "texto": "¿Mandan recordatorio antes de la cita?",
     "opciones": [
      "Sí, siempre",
      "A veces",
      "No"
     ],
     "una": true
    },
    {
     "id": "4.5",
     "tipo": "line",
     "texto": "Si lo mandan, ¿por qué medio y quién lo hace?"
    },
    {
     "id": "4.6",
     "tipo": "checks",
     "texto": "¿Qué tan seguido faltan o llegan tarde los clientes?",
     "opciones": [
      "Casi nunca",
      "Algunas veces por semana",
      "Todos los días"
     ],
     "una": true
    },
    {
     "id": "4.7",
     "tipo": "checks",
     "texto": "¿Qué datos le piden al cliente al llegar?",
     "opciones": [
      "Nombre completo",
      "Fecha de nacimiento",
      "Teléfono",
      "Correo",
      "Quién lo envía",
      "Datos para factura",
      "Cómo se enteró de ustedes",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "4.8",
     "tipo": "box",
     "texto": "Además de agendar y cobrar, ¿qué más hace recepción en un día normal?",
     "lineas": 2
    },
    {
     "id": "4.9",
     "tipo": "box",
     "texto": "¿Qué es lo que más se complica hoy en recepción?",
     "lineas": 3
    }
   ]
  },
  {
   "n": 5,
   "bloque": "2",
   "titulo": "Clientes, convenios y quién les recomienda",
   "ambos": false,
   "nota": null,
   "preguntas": [
    {
     "id": "5.1",
     "tipo": "checks",
     "texto": "¿Qué tipo de clientes tienen? Marquen todos.",
     "opciones": [
      "Clientes que llegan por su cuenta",
      "Clientes enviados por doctores",
      "Clínicas o consultorios",
      "Empresas con convenio",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "5.2",
     "tipo": "pair",
     "texto": "¿Cuántos doctores, clínicas o empresas les envían clientes al mes?",
     "campos": [
      "Aprox."
     ]
    },
    {
     "id": "5.3",
     "tipo": "checks",
     "texto": "¿Tienen convenios o precios especiales con alguno?",
     "opciones": [
      "Sí",
      "No"
     ],
     "una": true
    },
    {
     "id": "5.4",
     "tipo": "line",
     "texto": "Si los tienen, ¿cómo los llevan hoy?"
    },
    {
     "id": "5.5",
     "tipo": "checks",
     "texto": "¿Les gustaría ver cuántos clientes y cuánto ingreso les genera cada uno?",
     "opciones": [
      "Sí",
      "No",
      "Ya lo llevamos"
     ],
     "una": true
    },
    {
     "id": "5.6",
     "tipo": "checks",
     "texto": "¿Qué les gustaría hacer con su lista de clientes?",
     "opciones": [
      "Buscar su historial de visitas y pagos",
      "Mandar avisos o promociones",
      "Saber quién tiene saldo pendiente",
      "Ver de dónde llegan",
      "Otro:"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 6,
   "bloque": "2",
   "titulo": "Caja, cobranza y facturación",
   "ambos": false,
   "nota": null,
   "preguntas": [
    {
     "id": "6.1",
     "tipo": "checks",
     "texto": "¿Qué formas de pago aceptan?",
     "opciones": [
      "Efectivo",
      "Tarjeta (terminal)",
      "Transferencia",
      "Pago a crédito",
      "Convenio con empresa o aseguradora",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "6.2",
     "tipo": "line",
     "texto": "¿Quién cobra y quién hace el corte del día?"
    },
    {
     "id": "6.3",
     "tipo": "box",
     "texto": "¿Cómo hacen hoy el corte de caja?",
     "lineas": 2
    },
    {
     "id": "6.4",
     "tipo": "checks",
     "texto": "¿Facturan?",
     "opciones": [
      "Sí, cuando lo piden",
      "Rara vez",
      "No"
     ],
     "una": true
    },
    {
     "id": "6.5",
     "tipo": "line",
     "texto": "Si facturan, ¿quién lo hace y con qué programa?"
    },
    {
     "id": "6.6",
     "tipo": "box",
     "texto": "¿Manejan anticipos, pagos pendientes o a crédito? ¿Cómo les dan seguimiento?",
     "lineas": 2
    },
    {
     "id": "6.7",
     "tipo": "line",
     "texto": "¿Cómo registran los gastos del día (compras chicas, mensajería, etc.)?"
    },
    {
     "id": "6.8",
     "tipo": "checks",
     "texto": "¿Qué pagos fijos tiene el negocio que les gustaría tener controlados?",
     "opciones": [
      "Renta",
      "Luz, agua e internet",
      "Mantenimientos contratados",
      "Licencias o suscripciones",
      "Créditos o arrendamientos",
      "Otro:"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 7,
   "bloque": "3",
   "titulo": "Proveedores, compras e inventario",
   "ambos": false,
   "nota": null,
   "preguntas": [
    {
     "id": "7.1",
     "tipo": "box",
     "texto": "¿Qué insumos o materiales compran seguido?",
     "lineas": 2
    },
    {
     "id": "7.2",
     "tipo": "pair",
     "texto": "¿Cuántos proveedores manejan?",
     "campos": [
      "Proveedores"
     ]
    },
    {
     "id": "7.3",
     "tipo": "checks",
     "texto": "¿Cómo saben que algo se está acabando?",
     "opciones": [
      "Alguien lo revisa",
      "Cuando ya no hay",
      "Inventario en Excel o papel",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "7.4",
     "tipo": "table",
     "texto": "En las compras, ¿quién hace cada cosa?",
     "columnas": [
      "Paso",
      "Persona o puesto"
     ],
     "filas": [
      "Hace el pedido",
      "Recibe el material",
      "Autoriza el pago",
      "Paga al proveedor"
     ]
    },
    {
     "id": "7.5",
     "tipo": "checks",
     "texto": "¿Cómo les pagan a los proveedores?",
     "opciones": [
      "Al contado",
      "A crédito (días de plazo)",
      "Por transferencia",
      "En efectivo"
     ],
     "una": false
    },
    {
     "id": "7.6",
     "tipo": "checks",
     "texto": "¿Qué les gustaría que el sistema les avisara?",
     "opciones": [
      "Material por acabarse",
      "Pagos a proveedores por vencer",
      "Pedidos que no han llegado",
      "Otro:"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 8,
   "bloque": "3",
   "titulo": "Personal y turnos",
   "ambos": false,
   "nota": null,
   "preguntas": [
    {
     "id": "8.1",
     "tipo": "table",
     "texto": "¿Qué puestos hay en el negocio?",
     "columnas": [
      "Puesto",
      "Personas",
      "Horario o turno"
     ],
     "libre": 6
    },
    {
     "id": "8.2",
     "tipo": "checks",
     "texto": "¿Cómo registran la asistencia?",
     "opciones": [
      "Lista en papel",
      "Reloj checador",
      "Una app",
      "No se registra",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "8.3",
     "tipo": "box",
     "texto": "¿Cómo arman los turnos y cómo cubren una falta?",
     "lineas": 2
    },
    {
     "id": "8.4",
     "tipo": "box",
     "texto": "¿Cómo manejan vacaciones, permisos y faltas?",
     "lineas": 2
    },
    {
     "id": "8.5",
     "tipo": "checks",
     "texto": "La nómina la lleva…",
     "opciones": [
      "Un despacho o contador externo",
      "Alguien del negocio",
      "Los socios"
     ],
     "una": true
    },
    {
     "id": "8.6",
     "tipo": "checks",
     "texto": "¿Qué información del personal les gustaría tener en el sistema?",
     "opciones": [
      "Datos de contacto",
      "Fecha de ingreso",
      "Contratos",
      "Vacaciones y días tomados",
      "Documentos del expediente",
      "Otro:"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 9,
   "bloque": "4",
   "titulo": "Quién usa el sistema y qué puede ver",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "9.1",
     "tipo": "matrix",
     "texto": "Marquen lo que cada puesto debería poder ver o usar en el sistema.",
     "filas": [
      "Socios",
      "Administración",
      "Recepción",
      "Personal técnico",
      "Contador externo",
      "Otro:"
     ],
     "columnas": [
      "Agenda",
      "Clientes",
      "Cobros y caja",
      "Facturas",
      "Reportes de dinero",
      "Proveedores",
      "Personal y sueldos",
      "Ajustes"
     ]
    },
    {
     "id": "9.2",
     "tipo": "checks",
     "texto": "¿Quién será el administrador del sistema (da de alta usuarios, cambia precios y ve todo)?",
     "opciones": [
      "Los dos socios por igual",
      "Solo uno de los socios:",
      "Una persona de confianza:"
     ],
     "una": true
    },
    {
     "id": "9.3",
     "tipo": "checks",
     "texto": "¿Qué acciones deberían necesitar la aprobación de un socio?",
     "opciones": [
      "Descuentos",
      "Cancelar un cobro",
      "Cambiar precios",
      "Pagos a proveedores",
      "Alta o baja de personal",
      "Borrar un cliente o una cita",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "9.4",
     "tipo": "checks",
     "texto": "¿Quieren un registro de quién hizo cada cambio (quién cobró, canceló o editó)?",
     "opciones": [
      "Sí, indispensable",
      "Sería útil",
      "No hace falta"
     ],
     "una": true
    },
    {
     "id": "9.5",
     "tipo": "box",
     "texto": "¿Hay información que solo uno de los socios debería ver?",
     "lineas": 2
    },
    {
     "id": "9.6",
     "tipo": "checks",
     "texto": "¿Desde dónde usarían el sistema?",
     "opciones": [
      "Computadoras del local",
      "Celular",
      "Tablet",
      "Desde casa o fuera del local"
     ],
     "una": false
    }
   ]
  },
  {
   "n": 10,
   "bloque": "4",
   "titulo": "Reportes y avisos",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "10.1",
     "tipo": "checks",
     "texto": "¿Qué números les gustaría ver?",
     "opciones": [
      "Ingresos por día",
      "Ingresos por servicio",
      "Ingresos por cliente o convenio",
      "Gastos",
      "Pagos pendientes",
      "Clientes atendidos",
      "Comparación con el mes anterior",
      "Desempeño por persona del equipo",
      "Otro:"
     ],
     "una": false
    },
    {
     "id": "10.2",
     "tipo": "checks",
     "texto": "¿Cada cuándo les gustaría verlos?",
     "opciones": [
      "Todos los días",
      "Cada semana",
      "Cada mes"
     ],
     "una": false
    },
    {
     "id": "10.3",
     "tipo": "checks",
     "texto": "¿Por dónde les gustaría recibir los avisos o resúmenes?",
     "opciones": [
      "En el sistema",
      "Correo",
      "WhatsApp"
     ],
     "una": false
    },
    {
     "id": "10.4",
     "tipo": "box",
     "texto": "¿Hay algún reporte que hoy hagan a mano y que les gustaría que saliera solo?",
     "lineas": 2
    }
   ]
  },
  {
   "n": 11,
   "bloque": "4",
   "titulo": "Prioridades y qué sería éxito",
   "ambos": true,
   "nota": null,
   "preguntas": [
    {
     "id": "11.1",
     "tipo": "table",
     "texto": "¿Cuáles son los 3 problemas que más les cuestan hoy, en tiempo, dinero o errores?",
     "columnas": [
      "#",
      "Problema"
     ],
     "filas": [
      "1",
      "2",
      "3"
     ]
    },
    {
     "id": "11.2",
     "tipo": "box",
     "texto": "Si el sistema solo resolviera una cosa, ¿cuál sería?",
     "lineas": 2
    },
    {
     "id": "11.3",
     "tipo": "box",
     "texto": "Después de 3 meses de usarlo, ¿qué tendría que pasar para decir «valió la pena»?",
     "lineas": 3
    },
    {
     "id": "11.4",
     "tipo": "box",
     "texto": "¿Han usado otro programa de gestión antes? ¿Qué les gustó y qué no?",
     "lineas": 2
    },
    {
     "id": "11.5",
     "tipo": "line",
     "texto": "¿Para cuándo les gustaría empezar a usarlo?"
    },
    {
     "id": "11.6",
     "tipo": "box",
     "texto": "¿Algo más que debamos saber?",
     "lineas": 4
    }
   ]
  }
 ]
};
