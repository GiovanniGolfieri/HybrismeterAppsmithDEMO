export default {
	UIcount: -1,
	UIdata: [],
	selectedUIIndex: -1,

	start: async function() {
		await this.getUserUI();
		await JSedit.init();
	},

	getUserUI: async function () {
		const p_body = JSON.stringify({
			usr_id: appsmith.store.user,
			grants: appsmith.store.grants
		});

		const [response] = await QgetUIs.run({ p_body });
		const result = Object.values(response)[0];

		if (result["##"] === 0) {
			this.UIcount = result["count"];
			this.UIdata = result["@@"] || [];
			await this.setInitialSelection();
			return this.UIdata;
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},

	setInitialSelection: async function () {
		if (this.UIdata.length === 0) return;

		let index = 0;

		if (appsmith.store.selectedUIID) {
			const i = this.UIdata.findIndex(
				(item) => item.ui_id === appsmith.store.selectedUIID
			);
			if (i >= 0) {
				index = i;
			}
		}

		this.selectedUIIndex = index;

		const selected = this.UIdata[index];
		if (selected) {
			storeValue("selectedUIID", selected.ui_id, true);
			storeValue("selectedUIText", selected.ui_text, true);
			storeValue("selectedBldName", selected.bld_name, true);
			storeValue("selectedBldID", selected.bld_id, true);
		}
	},

	updateSelection: async function () {
		const selectedRow = Table1.selectedRow;
		if (selectedRow) {
			const newIndex = this.UIdata.findIndex(
				(item) => item.ui_id === selectedRow.ui_id
			);
			if (newIndex >= 0) {
				this.selectedUIIndex = newIndex;

				storeValue("selectedUIID", selectedRow.ui_id, true);
				storeValue("selectedUIText", selectedRow.ui_text, true);
				storeValue("selectedBldName", selectedRow.bld_name, true);
				storeValue("selectedBldID", selectedRow.bld_id, true);
			}
		}
	},

	getTableDefaultSelectedRowIndex: function () {
		return this.selectedUIIndex;
	},

	getSelectedUIindex: function () {
		if (appsmith.store.selectedUIID && Array.isArray(this.UIdata)) {
			const match = this.UIdata.find(
				(item) => item.ui_id === appsmith.store.selectedUIID
			);
			if (match) return match;
		}

		if (this.UIdata.length > 0 && this.selectedUIIndex >= 0) {
			return this.UIdata[this.selectedUIIndex];
		}

		return this.UIdata[0] || {};
	},


	//----------
	getBuildings: async () => {
		const p_body = JSON.stringify({
			grants: appsmith.store.grants
		});
		const [response] = await QgetBuildings.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			storeValue("buildingList",result["@@"],true);
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
			storeValue("buildingList",null,true);
		}
	},
};
