<template>
  <main class="mx-auto space-y-8 pb-10">
    <UiTitlePage
      title="Guía de PQRs"
      description="Cómo radicar peticiones, quejas y reclamos, y hacer seguimiento hasta su respuesta."
    >
      <DuiButton to="/user/tickets" color="primary" variant="ghost" size="sm">
        <i class="mdi mdi-chevron-left"></i>
        Volver a mis PQRs
      </DuiButton>
    </UiTitlePage>

    <section class="rounded-md border border-blue-200 bg-blue-50 p-4 text-blue-950 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
      <h2 class="font-semibold">¿Qué es un PQR?</h2>
      <p class="mt-1 text-sm">
        Es el canal oficial para comunicarte con el consejo de administración, la administración o el
        personal de seguridad del conjunto. Cada solicitud queda registrada con un número, puedes ver en qué
        estado está en todo momento y recibes un correo cada vez que te responden.
      </p>
    </section>

    <DuiTabs
      v-model="activeTab"
      :tabs="guideTabs"
      variant="underline"
      color="primary"
      size="sm"
      full-width
      aria-label="Secciones de la guía"
    />

    <section v-if="activeTab === 'conceptos'" class="space-y-4">
      <div>
        <p class="text-sm font-semibold uppercase text-blue-800 dark:text-blue-300">01 · Conceptos</p>
        <h2 class="text-2xl font-bold">Peticiones, quejas y reclamos</h2>
      </div>
      <ul class="list-disc space-y-2 pl-6">
        <li>
          <strong>Petición:</strong> una solicitud de información, un trámite o una propuesta. Por ejemplo,
          pedir un certificado, preguntar por el uso de una zona común o sugerir una mejora.
        </li>
        <li>
          <strong>Queja:</strong> una inconformidad con el comportamiento de una persona. Por ejemplo,
          ruido de un vecino, mascotas sin control o una mala atención en portería.
        </li>
        <li>
          <strong>Reclamo:</strong> una inconformidad con un servicio o con algo que no funciona. Por
          ejemplo, una filtración, un ascensor dañado o un cobro que consideras incorrecto.
        </li>
      </ul>

      <h3 class="pt-2 text-lg font-semibold">¿A quién dirigirlo?</h3>
      <p>Al crear el PQR eliges quién debe atenderlo. Puedes marcar más de una opción:</p>
      <ul class="list-disc space-y-2 pl-6">
        <li>
          <strong>Consejo de administración:</strong> decisiones de convivencia, propuestas, reglamento y
          temas que requieren aprobación del consejo.
        </li>
        <li>
          <strong>Administración:</strong> mantenimiento, cobros, certificados, contratos y funcionamiento
          general del conjunto.
        </li>
        <li>
          <strong>Seguridad:</strong> portería, control de acceso, visitantes, parqueaderos y vigilancia.
        </li>
      </ul>
      <aside aria-label="Quién puede ver tu PQR" class="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <strong>Importante:</strong> solo pueden ver tu PQR los destinatarios que marques y la administración
        del sistema. Ningún otro residente tiene acceso a lo que escribas.
      </aside>
    </section>

    <section v-if="activeTab === 'crear'" class="space-y-4">
      <div>
        <p class="text-sm font-semibold uppercase text-blue-800 dark:text-blue-300">02 · Radicar</p>
        <h2 class="text-2xl font-bold">Crear un PQR paso a paso</h2>
      </div>
      <ol class="list-decimal space-y-3 pl-6">
        <li>
          Entra a <strong>Gestión → PQRs</strong> en el menú superior y pulsa <strong>Nuevo PQR</strong>.
          Se abrirá un panel lateral con el formulario.
        </li>
        <li>
          En <strong>Unidad</strong>, selecciona el apartamento al que corresponde tu solicitud. Solo verás
          las unidades donde figuras como propietario, arrendatario o residente.
        </li>
        <li>
          En <strong>Asunto</strong>, escribe un título corto y claro. Por ejemplo:
          <em>“Filtración en el techo del baño”</em> en lugar de <em>“Problema”</em>.
        </li>
        <li>
          Marca a quién va dirigido. Por defecto aparecen marcados <strong>Consejo de administración</strong>
          y <strong>Administración</strong>; ajústalo según el tema.
        </li>
        <li>
          Describe tu solicitud en el editor. Puedes usar negritas, listas y enlaces. Incluye qué pasó,
          dónde, desde cuándo y qué esperas que se haga.
        </li>
        <li>
          Si tienes una foto o un documento de soporte, agrégalo en <strong>Adjuntos</strong> (imagen o PDF).
          Puedes subir un archivo nuevo o elegir uno de tus archivos ya cargados.
        </li>
        <li>
          Pulsa <strong>Guardar</strong>. Verás un mensaje de confirmación y tu PQR aparecerá en el listado
          con estado <strong>Abierto</strong>.
        </li>
      </ol>
      <aside aria-label="No se puede editar un PQR" class="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <strong>Revisa antes de guardar:</strong> una vez radicado, el PQR no se puede editar ni eliminar. Si
        olvidaste algo, agrégalo como una respuesta desde el detalle del PQR.
      </aside>
      <GuideFigure
        :src="images.newTicketButton"
        alt="Listado de PQRs con el botón Nuevo PQR resaltado"
        caption="El botón Nuevo PQR abre el formulario de radicación."
      />
      <GuideFigure
        :src="images.newTicketForm"
        alt="Formulario de nuevo PQR con unidad, asunto, destinatarios, descripción y adjuntos"
        caption="Formulario de radicación completo antes de guardar."
      />
    </section>

    <section v-if="activeTab === 'seguimiento'" class="space-y-4">
      <div>
        <p class="text-sm font-semibold uppercase text-blue-800 dark:text-blue-300">03 · Seguimiento</p>
        <h2 class="text-2xl font-bold">Consultar el estado de tus PQRs</h2>
      </div>
      <p>
        En <strong>Gestión → PQRs</strong> verás todos tus PQRs, del más reciente al más antiguo según su
        última actividad. Cada tarjeta muestra:
      </p>
      <ul class="list-disc space-y-2 pl-6">
        <li><strong>Número y asunto:</strong> pulsa el título para abrir el detalle.</li>
        <li><strong>Estado:</strong> en qué punto de la atención se encuentra (ver tabla).</li>
        <li><strong>Prioridad:</strong> la asigna el personal que lo atiende; al inicio aparece como <em>Sin asignar</em>.</li>
        <li><strong>Unidad y destinatarios</strong> del PQR.</li>
        <li><strong>Fechas</strong> de creación y de última actualización.</li>
        <li><strong>Número de respuestas</strong> y si tiene un adjunto.</li>
      </ul>
      <GuideFigure
        :src="images.ticketList"
        alt="Listado de PQRs con tarjetas que muestran estado, prioridad, fechas y respuestas"
        caption="Cada tarjeta resume el estado de un PQR."
      />

      <h3 class="pt-2 text-lg font-semibold">Estados de un PQR</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th class="py-2 pr-4">Estado</th>
              <th class="py-2 pr-4">Qué significa</th>
              <th class="py-2">¿Puedes responder?</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="option in ticketStatusOptions" :key="option.value">
              <td class="py-2 pr-4">
                <DuiBadge :color="option.color" variant="soft" size="sm">
                  <i class="mdi mr-1" :class="option.icon" />
                  {{ option.label }}
                </DuiBadge>
              </td>
              <td class="py-2 pr-4">{{ option.description }}</td>
              <td class="py-2">{{ closedStatuses.includes(option.value) ? 'No' : 'Sí' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 class="pt-2 text-lg font-semibold">Prioridad</h3>
      <p>
        El consejo, la administración o seguridad asignan la prioridad según la urgencia del caso:
        <strong>Baja</strong>, <strong>Media</strong>, <strong>Alta</strong> o <strong>Crítica</strong>. No
        la eliges tú, pero te sirve para saber qué tan pronto se espera atender tu solicitud.
      </p>
    </section>

    <section v-if="activeTab === 'respuestas'" class="space-y-4">
      <div>
        <p class="text-sm font-semibold uppercase text-blue-800 dark:text-blue-300">04 · Respuestas</p>
        <h2 class="text-2xl font-bold">Ver y enviar respuestas</h2>
      </div>
      <ol class="list-decimal space-y-3 pl-6">
        <li>
          Abre el PQR pulsando su título en el listado. En la parte superior verás el estado, la prioridad,
          la unidad, los destinatarios y las fechas.
        </li>
        <li>
          Debajo aparece tu solicitud original con su adjunto y, luego, la sección
          <strong>Respuestas</strong> en orden cronológico. Las respuestas del personal se destacan en color
          e indican quién respondió y su cargo; las tuyas aparecen como <strong>Tú</strong>.
        </li>
        <li>
          Para agregar información o contestar una pregunta, usa la sección <strong>Responder</strong> al
          final de la página: escribe tu mensaje, adjunta un archivo si lo necesitas y pulsa
          <strong>Enviar respuesta</strong>.
        </li>
      </ol>
      <aside aria-label="Cuándo no se puede responder" class="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        <strong>PQRs cerrados o rechazados:</strong> cuando un PQR está en estado <strong>Cerrado</strong> o
        <strong>Rechazado</strong> ya no admite respuestas. Si necesitas retomar el tema, radica un nuevo PQR
        y menciona el número del anterior.
      </aside>
      <GuideFigure
        :src="images.ticketDetail"
        alt="Detalle de un PQR con estado, prioridad, destinatarios y la solicitud original"
        caption="Detalle del PQR con toda su información."
      />
      <GuideFigure
        :src="images.ticketReplies"
        alt="Hilo de respuestas del PQR y formulario para responder"
        caption="Respuestas del personal y formulario para contestar."
      />

      <h3 class="pt-2 text-lg font-semibold">Notificaciones por correo</h3>
      <p>
        Cada vez que el consejo, la administración o seguridad responden tu PQR, recibes un correo en la
        dirección registrada en tu perfil. El correo indica quién respondió y, si cambió, el nuevo estado del
        PQR. Por tu privacidad, el contenido de la respuesta no se incluye: usa el enlace
        <strong>Ver mi PQR</strong> para leerla en la plataforma.
      </p>
      <GuideFigure
        :src="images.emailNotification"
        alt="Correo de notificación de nueva respuesta a un PQR con el enlace Ver mi PQR"
        caption="Ejemplo del correo que recibes cuando responden tu PQR."
      />
    </section>

    <section v-if="activeTab === 'consejos'" class="space-y-4">
      <div>
        <p class="text-sm font-semibold uppercase text-blue-800 dark:text-blue-300">05 · Recomendaciones</p>
        <h2 class="text-2xl font-bold">Para una atención más rápida</h2>
      </div>
      <ul class="list-disc space-y-2 pl-6">
        <li>Radica un PQR por cada tema; si mezclas varios asuntos, su atención se demora.</li>
        <li>Usa un asunto específico que permita identificar el caso con solo leerlo.</li>
        <li>Adjunta fotos o documentos de soporte siempre que puedas.</li>
        <li>Dirige el PQR solo a quienes corresponde; marcar a todos no lo hace más rápido.</li>
        <li>Revisa tu correo y responde pronto cuando el personal te pida información adicional.</li>
        <li>Mantén un lenguaje respetuoso; los PQRs quedan registrados y pueden ser revisados por el consejo.</li>
        <li>Para emergencias (incendio, inundación, riesgo para personas) comunícate de inmediato con portería; el PQR no reemplaza la atención urgente.</li>
      </ul>
    </section>

    <div class="border-t border-slate-200 pt-5 dark:border-slate-700">
      <DuiButton to="/user/tickets" color="primary">
        <i class="mdi mdi-format-list-bulleted"></i>
        Ir a mis PQRs
      </DuiButton>
    </div>
  </main>
</template>
<script setup lang="ts">
import UiTitlePage from '@/components/Ui/TitlePage.vue'
import GuideFigure from '@/components/Ui/GuideFigure.vue'
import { ref } from 'vue'
import { DuiBadge, DuiButton, DuiTabs } from '@dronico/droni-kit'
import { ticketStatusOptions } from '@/utils/tickets'
import newTicketButtonImage from '@/assets/img/guides/users/tickets/01newTicketButton.png'
import newTicketFormImage from '@/assets/img/guides/users/tickets/02newTicketForm.png'
import ticketListImage from '@/assets/img/guides/users/tickets/03ticketList.png'
import ticketDetailImage from '@/assets/img/guides/users/tickets/04ticketDetail.png'
import ticketRepliesImage from '@/assets/img/guides/users/tickets/05ticketReplies.png'
import emailNotificationImage from '@/assets/img/guides/users/tickets/06emailNotification.png'

const images = {
  newTicketButton: newTicketButtonImage,
  newTicketForm: newTicketFormImage,
  ticketList: ticketListImage,
  ticketDetail: ticketDetailImage,
  ticketReplies: ticketRepliesImage,
  emailNotification: emailNotificationImage,
}

// Statuses where residents can no longer reply (enforced by the backend)
const closedStatuses = ['close', 'rejected']

const activeTab = ref('conceptos')
const guideTabs = [
  { label: 'Conceptos', value: 'conceptos' },
  { label: 'Crear', value: 'crear' },
  { label: 'Seguimiento', value: 'seguimiento' },
  { label: 'Respuestas', value: 'respuestas' },
  { label: 'Consejos', value: 'consejos' },
]
</script>
