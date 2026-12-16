/* ZFLA | Configuración del portal */
window.PARK_INDICATORS_CONFIG = {
  // Enlace seguro existente. No contiene tokens de acceso ni contraseñas.
  powerBiUrl: "https://app.powerbi.com/reportEmbed?reportId=e9f60c22-50ae-486c-b06d-84946eed6ad9&autoAuth=true&ctid=85f12c7c-f7ae-4b32-a503-a98227167c73",

  // Mantener false mientras el informe contiene información interna.
  // Activar solo para un informe público independiente y autorizado (URL /view?r=...).
  // Esta opción NO concede ni restringe permisos en Power BI.
  allowPublicReport: false,

  reportWidth: 1440,
  reportHeight: 810,
  reportMinWidth: 760,
  // Reservas para las barras propias del servicio, en píxeles.
  secureExtraHeight: 56,
  publicExtraHeight: 56,

  // No eliminar la navegación de Power BI: permite cambiar entre las tres páginas.
  // La barra de acciones superior es prescindible en la presentación.
  showActionBar: false,

  draft: true,
  cutoffLabel: "Datos al 31 de octubre de 2026",
  introEnabled: true,
  introDuration: 2300
};
