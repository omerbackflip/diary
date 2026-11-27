<template>
  <div class="list row hebrew">
    <v-layout style="padding: 5px;">
      <v-row class="ma-0" style="place-content: space-around ;">
        <!-- בניין צפוני -->
        <v-col cols="12" md="3" class="pa-0">
          <v-card elevation="3" class="mb-3" color="blue lighten-4">
            <v-toolbar color="transparent" flat>
              <v-toolbar-title class="red--text">בניין צפוני</v-toolbar-title>
              <v-spacer></v-spacer>
              <v-col cols="auto" class="pa-1">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn v-bind="attrs" v-on="on" @click="callCamera">
                      <v-icon>mdi-camera</v-icon>
                    </v-btn>
                  </template>
                  <span>Open camera</span>
                </v-tooltip>
              </v-col>
              <v-spacer></v-spacer>
            </v-toolbar>
            <v-container fluid>
              <v-row>
                <v-col v-for="i in Array.from({ length: 2 }, (_, index) => 2 - index)" :key="i" cols="6"
                       class="px-0 py-1" :class="holderList[i+28] && holderList[i+28].payedFile ? 'bck-green' : ''">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize100" :class="isSold(holderList[i+28]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i+28])">
                    <div class="flat-heading" :class="getStatus(i+28)">
                      <span class="flat-number">{{ i+29 }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i+28]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i+28]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
              <v-row>
                <v-col v-for="i in Array.from({ length: 28 }, (_, index) => 28 - index)" :key="i" cols="3"
                       class="px-0 py-1 j-center">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize50" :class="isSold(holderList[i]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i])">
                    <div class="flat-heading" :class="getStatus(i)">
                      <span class="flat-number">{{ i + 1 }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
              <v-row>
                <v-col v-for="i in Array.from({ length: 1 }, (_, index) => 1 - index)" :key="i" cols="6"
                       class="px-0 py-1" :class="holderList[i-1] && holderList[i-1].payedFile ? 'bck-green' : ''">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize100" :class="isSold(holderList[i-1]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i-1])">
                    <div class="flat-heading" :class="getStatus(i-1)">
                      <span class="flat-number">{{ i }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i-1]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i-1]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
            </v-container>
          </v-card>
        </v-col>

        <!-- בניין דרומי -->
        <v-col cols="12" md="3" class="pa-0">
          <v-card elevation="3" class="mb-3" color="green lighten-4">
            <v-toolbar color="transparent" flat >
              <v-toolbar-title class="red--text">בניין דרומי</v-toolbar-title>
              <v-spacer></v-spacer>
              <v-col cols="auto" class="pa-1">
                <GooglePicker @picked="onFilePicked" :folderId="globalPicFolderId" icon="mdi-image-multiple" tooltip="Open Global pictures folder"/>
              </v-col>
              <v-spacer></v-spacer>
            </v-toolbar>
            <v-container fluid>
              <v-row>
                <v-col v-for="i in Array.from({ length: 2 }, (_, index) => 2 - index)" :key="i" cols="6"
                       class="px-0 py-1" :class="holderList[i+60] && holderList[i+60].payedFile ? 'bck-green' : ''">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize100" :class="isSold(holderList[i+60]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i+60])">
                    <div class="flat-heading" :class="getStatus(i+60)">
                      <span class="flat-number">{{ i+61 }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i+60]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i+60]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
              <v-row>
                <v-col v-for="i in Array.from({ length: 28 }, (_, index) => 28 - index)" :key="i" cols="3"
                        class="px-0 py-1 j-center">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize50" :class="isSold(holderList[i+32]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i+32])">
                    <div class="flat-heading" :class="getStatus(i+32)">
                      <span class="flat-number">{{ i + 33 }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i+32]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i+32]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
              <v-row>
                <v-col v-for="i in Array.from({ length: 2 }, (_, index) => 2 - index)" :key="i" cols="6"
                       class="px-0 py-1" :class="holderList[i+30] && holderList[i+30].payedFile ? 'bck-green' : ''">
                  <v-sheet rounded outlined elevation="1" class="mx-0 boxsize100" :class="isSold(holderList[i+30]) ? 'holder-name-bck' : ''" @click="openFlatChart(holderList[i+30])">
                    <div class="flat-heading" :class="getStatus(i+30)">
                      <span class="flat-number">{{ i+31 }}</span>
                      <span class="flat-details" dir="ltr">{{ getFlatDetails(holderList[i+30]) }}</span>
                    </div>
                    <v-row class="ma-0 desc-oflow">{{ getFlatLabel(holderList[i+30]) }}</v-row>
                  </v-sheet>
                </v-col>
              </v-row>
            </v-container>
          </v-card>
        </v-col>
      </v-row>

      <camera ref="camera" @captured="addMediaItems" />
      <modal-dialog ref="modalDialog"/>


    </v-layout>
  </div>
</template>



<script>
import apiService from "../../services/apiService";
import { HOLDER_MODEL, PRICELIST_MODEL, WORKING_FOLDER_ID, GLOBAL_PICS_FOLDER_ID, viewGDFile} from "../../constants/constants";
import Camera from "../../../../camera/frontend";
import GooglePicker from "./../GooglePicker.vue";
import { GoogleFileViewerModal as modalDialog } from '../../../../google/frontend';
import SpecificServiceEndPoints from "../../services/specificServiceEndPoints";

export default {
	name: "holders-dash",
  components: {Camera, GooglePicker, modalDialog},
  data() {
    return {
      holderList: [],
      pricesByFlatId: {},
      globalPicFolderId: GLOBAL_PICS_FOLDER_ID,
    };
  },

  methods: {
    // Here we collect holders and flat details through the shared generic API.
    async retrieveHolders() {
      try {
        const [holders, prices] = await Promise.all([
          apiService.clientGetEntities(HOLDER_MODEL),
          apiService.clientGetEntities(PRICELIST_MODEL),
        ]);
        // Match price-list records by flatId, independently of their returned order.
        this.pricesByFlatId = (prices.data || []).reduce((lookup, flat) => {
          lookup[flat.flatId] = flat;
          return lookup;
        }, {});
        // The building layout uses holders sorted by flat number.
        this.holderList = (holders.data || []).sort((a, b) => a.flatId - b.flatId);
      } catch (error) {
        console.error("Error loading holder dashboard:", error);
      }
    },

    // A nonempty holder name marks a sold flat; whitespace alone does not.
    isSold(holder) {
      return Boolean(holder && holder.name && holder.name.trim());
    },

    // Keep the buyer name for sold flats and show a formatted price for unsold flats.
    getFlatLabel(holder) {
      if (!holder) return "";
      if (this.isSold(holder)) return holder.name;
      const flat = this.pricesByFlatId[holder.flatId];
      return flat && flat.flatPrice != null ? flat.flatPrice.toLocaleString("en-US") : "";
    },

    // All tile headers show the price-list area and room count as (80/3).
    getFlatDetails(holder) {
      const flat = holder && this.pricesByFlatId[holder.flatId];
      return flat ? `(${flat.flatArea}/${flat.rooms})` : "";
    },

    // Tile clicks look up the chart by flatId and reuse the shared Drive viewer.
    async openFlatChart(holder) {
      const flat = holder && this.pricesByFlatId[holder.flatId];
      if (!flat || !flat.flatChart || !flat.flatChart.trim()) {
        window.alert("אין תוכנית לדירה זו");
        return;
      }
      await this.openFile(flat.flatChart);
    },

    getStatus (i) {
      switch (this.holderList[i] && this.holderList[i].status) {
        case 'טיפול דחוף' :
          return 'bck-red'
        default :
          return ''
      }
    },

    // The toolbar camera captures general project media, without selecting a flat.
    callCamera() {
      this.$refs.camera.toggleCamera();
    },

    async addMediaItems(media) {
      try {
        if (!WORKING_FOLDER_ID) {
          window.alert("Missing Working Google Drive folder.");
          return;
        }

        const mediaName = this.askForMediaName(media);
        if (!mediaName) return;

        await SpecificServiceEndPoints.uploadHolderPic({
          ...media,
          name: mediaName,
          parentFolderId: WORKING_FOLDER_ID,
        });
      } catch (error) {
        console.error("Error uploading global media:", error);
        const responseData = error.response && error.response.data;
        const message = this.isUploadTooLargeError(error)
          ? "The media file is too large. Choose a smaller size or record a shorter video."
          : responseData && responseData.message
          ? `${responseData.message}${responseData.step ? " (step: " + responseData.step + ")" : ""}`
          : error.message;
        window.alert("Error uploading media: " + message);
      }
    },

    // General uploads keep the existing filename format without a flat number.
    askForMediaName(media) {
      const defaultType = media && media.mediaType === "video" ? "video" : "pic";
      const defaultName = `holder-${defaultType}-${new Date().toISOString().slice(0, 10)}`;
      const name = window.prompt("Media name", defaultName);

      if (name === null) return null;

      const trimmedName = name.trim();
      if (!trimmedName) {
        window.alert("Media name is required.");
        return null;
      }

      return trimmedName;
    },

    isUploadTooLargeError(error) {
      return Boolean(
        (error.response && error.response.status === 413) ||
        (error.message && error.message.indexOf("413") !== -1)
      );
    },

    onFilePicked(file) {
      if (!file) return;
      this.openFile(file.fileId);
    },

    // Charts and toolbar gallery files share the same Google Drive modal.
    async openFile(fileId) {
       await viewGDFile(fileId, this.$refs.modalDialog);
    },
	},

  mounted() {
    this.retrieveHolders();
  },
};
</script>

<style scoped>
.list {
  margin: auto;
  cursor: pointer;
}

.hebrew {
  direction: rtl;
}

.bck-red {
  background-color: red;
}

.bck-green,
.holder-name-bck {
  background-color: lightgreen !important;
}

.desc-oflow {
  overflow: hidden;
  white-space: nowrap;
  font-size: 12px;
  color: blue;
  justify-content: center;
}


.flat-heading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  box-sizing: border-box;
  padding: 0 3px;
  margin: 4px 0;
  line-height: 20px;
  white-space: nowrap;
}

.flat-heading > span {
  flex: 0 0 auto;
  width: auto;
}

.flat-number {
  font-weight: 600;
}

.flat-details {
  font-size: 11px;
  white-space: nowrap;
  color: #455a64;
}

.boxsize50 {
  height: 50px;
  width: 85px;
}

.boxsize100 {
  height: 50px;
  width: 165px;
  justify-self: center;
}

.j-center {
  justify-items: center;
}
</style>
