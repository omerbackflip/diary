<template>
  <v-container fluid class="flat-followups" dir="rtl" :style="{ height: 'calc(100dvh - ' + $vuetify.application.top + 'px)' }">
    <v-card outlined class="flats-card" style="direction: rtl;">
      <!-- This area stays above the scrolling table, keeping the status filter visible. -->
      <v-card-text class="status-filter">
        <v-select v-model="selectedStatuses" :items="statusOptions" label="סטטוסים להצגה" hint="ללא בחירה מוצגים כל הסטטוסים" persistent-hint multiple chips small-chips deletable-chips dense />
      </v-card-text>
      <v-alert v-if="error" type="error" dense class="mx-4">{{ error }}</v-alert>
      <v-progress-linear v-if="loading" indeterminate />
      <v-simple-table class="flats-table" style="direction: rtl;" fixed-header height="100%">
        <thead><tr><th>דירה</th><th>קומה</th><th>חדרים</th><th>מחיר</th><th>לידים</th></tr></thead>
        <tbody>
          <template v-for="flat in flats">
            <tr :key="flat.flatId" class="flat-row" :class="{ 'flat-row-open': expandedFlat === flat.flatId && flat.leads.length, 'flat-row-empty': !flat.leads.length }" @click="toggleFlat(flat)">
              <td>
                <button type="button" class="flat-toggle" :disabled="!flat.leads.length"
                  :aria-expanded="expandedFlat === flat.flatId && flat.leads.length ? 'true' : 'false'"
                  :aria-controls="'flat-leads-' + flat.flatId" @click.stop="toggleFlat(flat)">
                  <strong>{{ flat.flatId }}</strong>
                </button>
              </td>
              <td>{{ flat.floor == null ? '—' : flat.floor }}</td>
              <td>{{ flat.rooms == null ? '—' : flat.rooms }}</td>
              <td class="flat-price">{{ formatNumber(flat.flatPrice) }}<span v-if="flat.flatPrice != null" class="price-currency"> ₪</span></td>
              <td><v-chip small :color="flat.leads.length ? 'primary' : undefined" outlined>{{ flat.leads.length }}</v-chip></td>
            </tr>
            <tr v-show="expandedFlat === flat.flatId && flat.leads.length" :id="'flat-leads-' + flat.flatId" :key="'leads-' + flat.flatId" class="expanded-row">
              <td colspan="5" class="lead-cell">
                <v-list aria-label="לידים בדירה">
                  <v-list-item v-for="lead in flat.leads" :key="lead._id" @click="openLead(lead)">
                    <v-list-item-content>
                      <div class="lead-heading">
                        <strong class="lead-name">{{ lead.name || 'ללא שם' }}</strong>
                        <span class="lead-phone" dir="ltr">{{ lead.phone }}</span>
                        <span class="lead-status">{{ lead.status }}</span>
                      </div>
                      <div class="lead-description mt-2">{{ lead.description }}</div>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </td>
            </tr>
          </template>
        </tbody>
      </v-simple-table>
      <v-card-text v-if="!loading && !error && !flats.length">אין דירות להצגה.</v-card-text>
    </v-card>
    <lead-form ref="leadForm" @saved="load" />
  </v-container>
</template>

<script>
import apiService from '../../services/apiService';
import { LEAD_MODEL, PRICELIST_MODEL, NEW_LEAD } from '../../constants/constants';
import LeadForm from './LeadForm.vue';

const STATUS_FILTER_KEY = 'DiaryFlatFollowupStatuses';

export default {
  name: 'flat-followups',
  components: { LeadForm },
  data: () => ({ leads: [], prices: [], selectedStatuses: [], expandedFlat: null, loading: false, error: '' }),
  created() {
    // Restore the last status selection saved in this browser.
    try {
      const statuses = JSON.parse(localStorage.getItem(STATUS_FILTER_KEY));
      if (Array.isArray(statuses)) this.selectedStatuses = statuses.filter(status => typeof status === 'string');
    } catch (_) { /* Ignore unavailable storage or invalid saved preferences. */ }
  },
  watch: {
    selectedStatuses: {
      deep: true,
      handler(statuses) {
        // Remember changes for the next visit, without writing to the database.
        try { localStorage.setItem(STATUS_FILTER_KEY, JSON.stringify(statuses)); }
        catch (_) { /* Filtering still works when browser storage is unavailable. */ }
      }
    }
  },
  computed: {
    statusOptions() {
      // Keep saved selections available as chips even before leads finish loading.
      return [...new Set([...this.leads.map(lead => lead.status || ''), ...this.selectedStatuses])]
        .map(status => ({ text: status || 'ללא סטטוס', value: status }));
    },
    flats() {
      // Group matching leads once so each flat gets its rows and filtered count.
      const leadsByFlat = this.leads.reduce((groups, lead) => {
        if (this.selectedStatuses.length && !this.selectedStatuses.includes(lead.status || '')) return groups;
        const id = Number(lead.mainFlatId);
        (groups[id] || (groups[id] = [])).push(lead);
        return groups;
      }, {});
      // Use the price list as the source of flats and exclude those marked sold.
      return this.prices.filter(flat => Number(flat.flatId) > 0 && !/נמכר|sold/i.test(flat.status || ''))
        .map(flat => ({ ...flat, leads: leadsByFlat[Number(flat.flatId)] || [] }))
        .sort((a, b) => Number(a.flatId) - Number(b.flatId));
    }
  },
  mounted() {
    this.load();
    this.$root.$on('addNewLead', this.addLead);
  },
  beforeDestroy() { this.$root.$off('addNewLead', this.addLead); },
  methods: {
    toggleFlat(flat) {
      // Flats with no matching leads must not expand.
      if (flat.leads.length) this.expandedFlat = this.expandedFlat === flat.flatId ? null : flat.flatId;
    },
    formatNumber(value) { return value == null ? '—' : Number(value).toLocaleString('he-IL'); },
    async load() {
      this.loading = true;
      this.error = '';
      try {
        const role = localStorage.getItem('DiaryAuthenticated');
        // Read through shared CRUD and preserve the existing viewer lead scope.
        const [leads, prices] = await Promise.all([
          apiService.clientGetEntities(LEAD_MODEL, role === 'viewer' ? { arrivedFrom: 'יד1' } : {}),
          apiService.clientGetEntities(PRICELIST_MODEL)
        ]);
        this.leads = leads.data || [];
        this.prices = prices.data || [];
      } catch (_) { this.error = 'טעינת הנתונים נכשלה. נסו לרענן.'; }
      finally { this.loading = false; }
    },
    // Edit a copy so cancelling the form does not change the displayed lead.
    openLead(lead) { this.$refs.leadForm.open({ ...lead }, false); },
    addLead() { this.$refs.leadForm.open({ ...NEW_LEAD }, true); }
  }
};
</script>

<style scoped>
.flat-followups { text-align: right; }
/* The card fills the available screen; only the table body scrolls. */
.flats-card { height: 100%; display: flex; flex-direction: column; overflow: hidden; }
.status-filter { flex: 0 0 auto; background-color: inherit; }
.flats-table { flex: 1 1 auto; min-height: 0; overflow: hidden; }
.lead-heading { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; gap: 8px 20px; }
.lead-name { text-align: right; }
.lead-phone { text-align: center; }
.lead-status { text-align: left; }
.flats-table th, .flats-table td { text-align: right !important; }
.flats-table th { background: rgba(128, 128, 128, .08); white-space: nowrap; }
.flat-row { cursor: pointer; }
.flat-row-empty, .flat-toggle:disabled { cursor: default; }
.flat-row-open { background: rgba(25, 118, 210, .08); }
.flat-toggle { padding: 12px 0; color: inherit; }
.flat-price { white-space: nowrap; font-variant-numeric: tabular-nums; }
.price-currency { opacity: .65; }
.flats-table td.lead-cell { padding: 16px 24px; background: rgba(128, 128, 128, .04); }
.flats-table .expanded-row:hover { background: transparent !important; }
.lead-description { white-space: pre-wrap; overflow-wrap: anywhere; }
.v-list-item + .v-list-item { border-top: 1px solid rgba(128, 128, 128, .3); }
</style>
