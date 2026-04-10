export default {
	//static properties
	fromList: undefined,
	fromLabel: '',
	icoPeriod: "lock",
	s2visible: false,

	WCmeters: "",
	WHmeters: "",
	HHmeters: "",


	//----------
	init: async () => {
		const [_, meters] = await Promise.all([
			this.getPeriods(),
			this.getMeterList()
		]);

		const toOptions = (list) =>
		Array.isArray(list) ? list.map((m) => ({ label: m.label, value: m.value })) : [];
		this.WCmeters = toOptions(meters.WC);
		this.WHmeters = toOptions(meters.WH);
		this.HHmeters = toOptions(meters.HH);
		await new Promise(resolve => setTimeout(resolve, 500));
		this.getWaterMeasures();
		this.getHeatMeasures();
	},

	//----------
	togglePeriod: () => {
		if(this.icoPeriod === "unlock") {
			this.icoPeriod = "lock";
			this.fromLabel ='';
			this.s2visible = false;
			this.getWaterMeasures();
			this.getHeatMeasures();
		} else {
			this.icoPeriod = "unlock";
			this.fromLabel ='DA';
			this.s2visible = true;
		}
	},

	//----------
	getPeriods: async () => {
		const p_body = JSON.stringify({
			ui_id: appsmith.store.selectedUIID
		});
		const [response] = await QgetMeasPeriods.run({ p_body });
		const result = Object.values(response)[0];

		if (result["##"] === 0) {
			return result["@@"].map((item) => {
				const date = new Date(item.name + "-01");
				const monthName = date.toLocaleString(undefined, { month: "long" });
				const year = date.getFullYear();
				return { 
					label: `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`, 
					value: item.name // <-- "2025-06"
				};
			})
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},


	//----------
	getMeterList: async () => {
		const p_body = JSON.stringify({
			ui_ID: appsmith.store.selectedUIID,
			mode: 1
		});
		const [response] = await QgetMeters.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},

	//----------
	resetMeterLists: async () => {
		this.WCmeters = "";
		this.WHmeters = "";
		this.HHmeters = "";
	},


	//----------
	getWaterMeasures: async () => {
		const p_body = JSON.stringify({
			mtr_ids: [...(CheckWC.selectedValues || []), ...(CheckWH.selectedValues || [])],
			dateFrom: Select1.selectedOptionValue + "-01",
			dateTo: (() => {
				const parts = this.s2visible ? Select2.selectedOptionValue.split("-") : Select1.selectedOptionValue.split("-");
				const year = parseInt(parts[0], 10);
				const month = parseInt(parts[1], 10);
				const lastDay = new Date(year, month, 0);
				return lastDay.toISOString().split("T")[0];
			})()
		});
		const [response] = await QgetMeasures.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	},


	//----------
	getHeatMeasures: async () => {
		const p_body = JSON.stringify({
			mtr_ids: (CheckHH.selectedValues || []),
			dateFrom: Select1.selectedOptionValue + "-01",
			dateTo: (() => {
				const parts = this.s2visible ? Select2.selectedOptionValue.split("-") : Select1.selectedOptionValue.split("-");
				const year = parseInt(parts[0], 10);
				const month = parseInt(parts[1], 10);
				const lastDay = new Date(year, month, 0);
				return lastDay.toISOString().split("T")[0];
			})()
		});
		const [response] = await QgetMeasures.run({ p_body });
		const result = Object.values(response)[0];
		if (result["##"] === 0) {
			return result["@@"];
		} else {
			showAlert(`Errore: ${result["@@"]}`, "error");
		}
	}

}
