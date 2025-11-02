/// <reference path="../typings/_custom.d.ts" />

import {Component, View} from 'angular2/angular2';
import {CORE_DIRECTIVES, FORM_DIRECTIVES} from 'angular2/angular2';

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  description: string;
}

interface Booking {
  id: number;
  clientName: string;
  serviceId: string;
  date: string;
  time: string;
  notes?: string;
}

interface WeeklySchedule {
  [key: string]: string[];
}

interface Merchant {
  id: string;
  name: string;
  profession: string;
  description: string;
  location: string;
  services: Service[];
  weeklySchedule: WeeklySchedule;
  bookings: Booking[];
}

interface DateOption {
  iso: string;
  label: string;
  machineLabel: string;
}

interface BookingView extends Booking {
  serviceName: string;
  duration: number;
}

const WEEKDAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const WEEKDAY_LABELS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

function pad(value: number): string {
  return value < 10 ? '0' + value : value.toString();
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function buildDateOptions(days = 14): DateOption[] {
  const today = new Date();
  const options: DateOption[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const current = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    const dayIndex = current.getDay();
    const label = `${WEEKDAY_LABELS[dayIndex]} ${pad(current.getDate())}/${pad(current.getMonth() + 1)}`;
    options.push({
      iso: toIsoDate(current),
      label,
      machineLabel: WEEKDAY_KEYS[dayIndex]
    });
  }
  return options;
}

@Component({
  selector: 'app'
})
@View({
  directives: [CORE_DIRECTIVES, FORM_DIRECTIVES],
  styles: [`
    main.planner {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      margin: 2rem auto;
      max-width: 980px;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 10px 35px rgba(18, 38, 63, 0.08);
      overflow: hidden;
    }

    header.planner__hero {
      padding: 2.5rem 3rem 2rem 3rem;
      background: linear-gradient(135deg, #5c6ac4, #4c51bf);
      color: #ffffff;
    }

    header.planner__hero h1 {
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 600;
    }

    header.planner__hero p {
      margin: 0;
      opacity: 0.9;
      line-height: 1.6;
    }

    section.planner__content {
      padding: 2.5rem 3rem 3rem 3rem;
      display: grid;
      grid-template-columns: 320px 1fr;
      grid-gap: 2.5rem;
    }

    .merchant-selector label,
    .booking-form label {
      display: block;
      font-weight: 600;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6b7280;
      margin-bottom: 0.75rem;
    }

    select,
    input,
    textarea {
      width: 100%;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 0.65rem 0.75rem;
      font-size: 0.95rem;
      transition: border-color 0.2s ease;
      font-family: inherit;
      box-sizing: border-box;
    }

    select:focus,
    input:focus,
    textarea:focus {
      border-color: #5c6ac4;
      outline: none;
      box-shadow: 0 0 0 3px rgba(92, 106, 196, 0.15);
    }

    .merchant-card {
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.75rem;
      margin-bottom: 1.5rem;
      background: #f9fafb;
    }

    .merchant-card h2 {
      margin: 0;
      font-size: 1.4rem;
      font-weight: 600;
      color: #1f2937;
    }

    .merchant-card p.profession {
      margin: 0.35rem 0 0.85rem 0;
      font-size: 0.9rem;
      color: #4b5563;
    }

    .merchant-card ul {
      padding: 0;
      margin: 1.25rem 0 0 0;
      list-style: none;
    }

    .merchant-card li {
      padding: 0.5rem 0;
      border-bottom: 1px solid #e5e7eb;
      font-size: 0.95rem;
    }

    .merchant-card li:last-child {
      border-bottom: none;
    }

    .merchant-card strong {
      color: #111827;
    }

    .booking-form {
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.75rem;
      background: #ffffff;
      margin-bottom: 1.75rem;
    }

    .booking-form h3,
    .availability-manager h3,
    .upcoming-bookings h3 {
      margin-top: 0;
      font-size: 1.1rem;
      color: #1f2937;
    }

    .booking-form button {
      background: #4c51bf;
      border: none;
      color: #ffffff;
      border-radius: 10px;
      padding: 0.75rem 1.5rem;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      margin-top: 1rem;
    }

    .booking-form button[disabled] {
      background: #c7d2fe;
      cursor: not-allowed;
    }

    .availability-manager {
      border: 1px dashed #cbd5f5;
      border-radius: 16px;
      padding: 1.5rem;
      background: #f5f7ff;
    }

    .slots-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 0.75rem;
      margin-top: 1rem;
    }

    .slot {
      border-radius: 10px;
      padding: 0.6rem 0.75rem;
      text-align: center;
      font-weight: 600;
      font-size: 0.9rem;
      border: 1px solid transparent;
    }

    .slot--available {
      background: #ecfdf5;
      color: #047857;
      border-color: #6ee7b7;
    }

    .slot--booked {
      background: #fef2f2;
      color: #b91c1c;
      border-color: #fecaca;
    }

    .slot--blocked {
      background: #f3f4f6;
      color: #4b5563;
      border-color: #d1d5db;
    }

    .slot button {
      background: transparent;
      border: none;
      font-weight: 600;
      cursor: pointer;
      color: inherit;
    }

    .slot button[disabled] {
      cursor: not-allowed;
      opacity: 0.5;
    }

    .upcoming-bookings ul {
      list-style: none;
      padding: 0;
      margin: 1rem 0 0 0;
    }

    .upcoming-bookings li {
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 1rem;
      margin-bottom: 0.75rem;
      background: #ffffff;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }

    .upcoming-bookings strong {
      color: #111827;
    }

    .empty-message {
      color: #6b7280;
      font-style: italic;
      margin-top: 1rem;
    }

    @media (max-width: 960px) {
      section.planner__content {
        grid-template-columns: 1fr;
      }
    }
  `],
  template: `
    <main class="planner">
      <header class="planner__hero">
        <h1>Planificateur de rendez-vous</h1>
        <p>
          Démonstration inspirée de Planity pour aider les professionnels à organiser leurs disponibilités,
          proposer leurs prestations et permettre à leurs clients de réserver un rendez-vous en ligne.
        </p>
      </header>

      <section class="planner__content">
        <aside class="merchant-selector">
          <label for="merchant">Choisir un professionnel</label>
          <select id="merchant" [(ng-model)]="selectedMerchantId" (change)="onMerchantChange()">
            <option *ng-for="#merchant of merchants" value="{{ merchant.id }}">
              {{ merchant.name }} — {{ merchant.profession }}
            </option>
          </select>

          <article class="merchant-card" *ng-if="selectedMerchant">
            <h2>{{ selectedMerchant.name }}</h2>
            <p class="profession">{{ selectedMerchant.profession }} · {{ selectedMerchant.location }}</p>
            <p>{{ selectedMerchant.description }}</p>
            <ul>
              <li *ng-for="#service of selectedMerchant.services">
                <strong>{{ service.name }}</strong><br>
                {{ service.duration }} min · {{ service.price }} €<br>
                <small>{{ service.description }}</small>
              </li>
            </ul>
          </article>
        </aside>

        <section>
          <form class="booking-form" (submit)="bookAppointment($event)">
            <h3>Réserver un rendez-vous</h3>

            <label for="service">Prestation</label>
            <select id="service" [(ng-model)]="selectedServiceId">
              <option *ng-for="#service of selectedMerchant.services" value="{{ service.id }}">
                {{ service.name }} — {{ service.duration }} min
              </option>
            </select>

            <label for="date">Date</label>
            <select id="date" [(ng-model)]="selectedDate" (change)="onDateChange()">
              <option *ng-for="#option of dateOptions" value="{{ option.iso }}">
                {{ option.label }}
              </option>
            </select>

            <label for="slot">Créneau disponible</label>
            <select id="slot" [(ng-model)]="selectedSlot">
              <option *ng-for="#slot of availableSlots()" value="{{ slot }}">
                {{ slot }}
              </option>
            </select>
            <p *ng-if="availableSlots().length === 0" class="empty-message">
              Aucun créneau disponible pour cette date. Essayez une autre journée ou débloquez un créneau.
            </p>

            <label for="client">Nom du client</label>
            <input id="client" type="text" [(ng-model)]="clientName" placeholder="Nom et prénom" required>

            <label for="notes">Notes</label>
            <textarea id="notes" rows="3" [(ng-model)]="bookingNotes" placeholder="Ex: allergies, préférences, plaque d'immatriculation..."></textarea>

            <button type="submit" [disabled]="!canBook()">Confirmer la réservation</button>
          </form>

          <section class="availability-manager" *ng-if="selectedMerchant">
            <h3>Gestion des disponibilités — {{ selectedDateLabel() }}</h3>
            <p>
              Bloquez ou débloquez un créneau pour tenir compte d'une absence exceptionnelle sans modifier
              le planning hebdomadaire.
            </p>
            <div class="slots-grid">
              <div *ng-for="#slot of baseSlotsForSelectedDate()" class="slot {{ slotClass(slot) }}">
                {{ slot }}
                <div>
                  <button type="button" (click)="toggleBlock(slot)" [disabled]="isSlotBooked(slot)">
                    {{ isSlotBlocked(slot) ? 'Débloquer' : 'Bloquer' }}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section class="upcoming-bookings" *ng-if="selectedMerchant">
            <h3>Rendez-vous à venir</h3>
            <ul *ng-if="upcomingBookings().length > 0">
              <li *ng-for="#booking of upcomingBookings()">
                <div>
                  <strong>{{ booking.date }} · {{ booking.time }}</strong><br>
                  {{ booking.clientName }} — {{ booking.serviceName }} ({{ booking.duration }} min)
                </div>
                <small *ng-if="booking.notes">{{ booking.notes }}</small>
              </li>
            </ul>
            <p *ng-if="upcomingBookings().length === 0" class="empty-message">
              Aucun rendez-vous planifié pour le moment.
            </p>
          </section>
        </section>
      </section>
    </main>
  `
})
export class App {
  merchants: Merchant[] = [
    {
      id: 'atelier-soleil',
      name: 'Atelier Soleil',
      profession: 'Salon de coiffure',
      description: 'Coupe, couleur et soins capillaires pour toute la famille dans une ambiance chaleureuse.',
      location: 'Lyon 2e',
      services: [
        { id: 'cut-brush', name: 'Coupe & Brushing', duration: 45, price: 48, description: 'Shampooing, coupe personnalisée et brushing.' },
        { id: 'color-gloss', name: 'Couleur & Gloss', duration: 90, price: 85, description: 'Coloration complète avec gloss protecteur.' },
        { id: 'barber', name: 'Taille de barbe', duration: 30, price: 22, description: 'Taille, contours et soin de barbe.' }
      ],
      weeklySchedule: {
        tuesday: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
        wednesday: ['09:00', '10:00', '11:00', '14:00', '15:00', '17:00'],
        thursday: ['09:30', '10:30', '11:30', '13:30', '14:30', '16:00'],
        friday: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:30'],
        saturday: ['09:00', '10:00', '11:00', '12:00', '14:00']
      },
      bookings: [
        { id: 1, clientName: 'Camille M.', serviceId: 'cut-brush', date: toIsoDate(new Date()), time: '14:00', notes: 'Cheveux longs' }
      ]
    },
    {
      id: 'garage-du-centre',
      name: 'Garage du Centre',
      profession: 'Garagiste',
      description: 'Entretien, réparations et préparation au contrôle technique pour toutes marques.',
      location: 'Bordeaux Bastide',
      services: [
        { id: 'maintenance', name: 'Révision complète', duration: 120, price: 160, description: 'Vidange, filtres et 50 points de contrôle.' },
        { id: 'diagnostic', name: 'Diagnostic électronique', duration: 60, price: 75, description: 'Lecture des codes défauts et rapport détaillé.' },
        { id: 'tires', name: 'Changement de pneus', duration: 90, price: 98, description: 'Permutation et équilibrage des quatre pneus.' }
      ],
      weeklySchedule: {
        monday: ['08:30', '10:30', '13:30', '15:30'],
        tuesday: ['08:30', '09:30', '11:30', '14:00', '16:00'],
        wednesday: ['08:30', '09:30', '13:30', '15:30'],
        thursday: ['08:30', '10:30', '13:30', '15:30'],
        friday: ['08:30', '10:30', '13:30']
      },
      bookings: [
        { id: 2, clientName: 'Jules M.', serviceId: 'maintenance', date: toIsoDate(new Date()), time: '08:30' }
      ]
    },
    {
      id: 'studio-zen',
      name: 'Studio Zen',
      profession: 'Spa & bien-être',
      description: 'Massages, soins du visage et rituels bien-être inspirés de traditions du monde.',
      location: 'Nice centre',
      services: [
        { id: 'massage', name: 'Massage signature', duration: 60, price: 72, description: 'Massage relaxant aux huiles essentielles.' },
        { id: 'facial', name: 'Soin du visage éclat', duration: 50, price: 64, description: 'Nettoyage profond et masque éclat immédiat.' },
        { id: 'ritual', name: 'Rituel hammam & gommage', duration: 90, price: 95, description: 'Accès hammam, gommage et enveloppement corporel.' }
      ],
      weeklySchedule: {
        monday: ['10:00', '11:30', '13:30', '15:00', '16:30'],
        tuesday: ['10:00', '11:30', '13:30', '15:00', '16:30'],
        thursday: ['10:00', '11:30', '13:30', '15:00', '16:30'],
        friday: ['10:00', '11:30', '13:30', '15:00'],
        saturday: ['10:00', '11:30', '13:30', '15:00']
      },
      bookings: []
    }
  ];

  dateOptions: DateOption[] = buildDateOptions();
  selectedMerchantId: string = this.merchants[0].id;
  selectedServiceId: string = this.merchants[0].services[0].id;
  selectedDate: string = this.dateOptions[0].iso;
  selectedSlot: string = '';
  clientName: string = '';
  bookingNotes: string = '';
  private bookingCounter = 100;
  private blockedSlots: {[merchantId: string]: {[isoDate: string]: {[time: string]: boolean}}} = {};

  constructor() {
    this.selectedSlot = this.firstAvailableSlot();
  }

  get selectedMerchant(): Merchant {
    return this.merchants.filter((merchant: Merchant) => merchant.id === this.selectedMerchantId)[0];
  }

  onMerchantChange() {
    if (this.selectedMerchant) {
      this.selectedServiceId = this.selectedMerchant.services[0].id;
    }
    this.refreshSelection();
  }

  onDateChange() {
    this.refreshSelection();
  }

  availableSlots(): string[] {
    const merchant = this.selectedMerchant;
    if (!merchant) {
      return [];
    }
    const dayKey = this.dayKeyForSelectedDate();
    const baseSlots = merchant.weeklySchedule[dayKey] || [];
    return baseSlots.filter((slot: string) => !this.isSlotBlocked(slot) && !this.isSlotBooked(slot));
  }

  baseSlotsForSelectedDate(): string[] {
    const merchant = this.selectedMerchant;
    if (!merchant) {
      return [];
    }
    const dayKey = this.dayKeyForSelectedDate();
    return merchant.weeklySchedule[dayKey] || [];
  }

  slotClass(slot: string): string {
    if (this.isSlotBooked(slot)) {
      return 'slot--booked';
    }
    if (this.isSlotBlocked(slot)) {
      return 'slot--blocked';
    }
    return 'slot--available';
  }

  selectedDateLabel(): string {
    const option = this.dateOptions.filter((candidate: DateOption) => candidate.iso === this.selectedDate)[0];
    return option ? option.label : this.selectedDate;
  }

  bookAppointment(event: Event) {
    event.preventDefault();
    const merchant = this.selectedMerchant;
    const service = merchant ? merchant.services.filter((item: Service) => item.id === this.selectedServiceId)[0] : null;
    if (!merchant || !service || !this.canBook()) {
      return;
    }

    this.bookingCounter += 1;
    const booking: Booking = {
      id: this.bookingCounter,
      clientName: this.clientName,
      serviceId: service.id,
      date: this.selectedDate,
      time: this.selectedSlot,
      notes: this.bookingNotes
    };
    merchant.bookings.push(booking);

    this.clientName = '';
    this.bookingNotes = '';
    this.refreshSelection();
  }

  toggleBlock(slot: string) {
    const merchantId = this.selectedMerchantId;
    const date = this.selectedDate;
    if (!this.blockedSlots[merchantId]) {
      this.blockedSlots[merchantId] = {};
    }
    if (!this.blockedSlots[merchantId][date]) {
      this.blockedSlots[merchantId][date] = {};
    }

    if (this.blockedSlots[merchantId][date][slot]) {
      delete this.blockedSlots[merchantId][date][slot];
    } else {
      this.blockedSlots[merchantId][date][slot] = true;
    }
    this.refreshSelection();
  }

  isSlotBlocked(slot: string): boolean {
    const merchantSlots = this.blockedSlots[this.selectedMerchantId];
    if (!merchantSlots) {
      return false;
    }
    const dateSlots = merchantSlots[this.selectedDate];
    return !!(dateSlots && dateSlots[slot]);
  }

  isSlotBooked(slot: string): boolean {
    const merchant = this.selectedMerchant;
    if (!merchant) {
      return false;
    }
    return merchant.bookings.filter((booking: Booking) => booking.date === this.selectedDate && booking.time === slot).length > 0;
  }

  upcomingBookings(): BookingView[] {
    const merchant = this.selectedMerchant;
    if (!merchant) {
      return [];
    }
    const todayIso = toIsoDate(new Date());
    const bookings = merchant.bookings
      .filter((booking: Booking) => booking.date >= todayIso)
      .map((booking: Booking) => {
        const service = merchant.services.filter((candidate: Service) => candidate.id === booking.serviceId)[0];
        return {
          id: booking.id,
          clientName: booking.clientName,
          serviceId: booking.serviceId,
          date: booking.date,
          time: booking.time,
          notes: booking.notes,
          serviceName: service ? service.name : 'Prestation',
          duration: service ? service.duration : 0
        };
      });

    return bookings.sort((a: BookingView, b: BookingView) => {
      const timeA = `${a.date} ${a.time}`;
      const timeB = `${b.date} ${b.time}`;
      return timeA < timeB ? -1 : timeA > timeB ? 1 : 0;
    });
  }

  canBook(): boolean {
    return !!(this.clientName && this.selectedSlot && this.availableSlots().length > 0);
  }

  private dayKeyForSelectedDate(): string {
    const selected = this.dateOptions.filter((option: DateOption) => option.iso === this.selectedDate)[0];
    return selected ? selected.machineLabel : WEEKDAY_KEYS[new Date(this.selectedDate).getDay()];
  }

  private refreshSelection() {
    const available = this.availableSlots();
    this.selectedSlot = available.length > 0 ? available[0] : '';
  }

  private firstAvailableSlot(): string {
    const slots = this.availableSlots();
    return slots.length > 0 ? slots[0] : '';
  }
}
