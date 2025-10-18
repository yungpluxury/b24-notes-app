<head>
	<script src="//api.bitrix24.com/api/v1/"></script>
	<style>
		#progress-container {
			width: 100%;
			background: #ddd;
			border-radius: 10px;
			margin: 20px auto;
			overflow: hidden;
			max-width: calc(100% - 20px);
		}

		#progress-bar {
			width: 0;
			height: 20px;
			background: #4caf50;
			text-align: center;
			color: white;
			line-height: 20px;
			font-size: 12px;
			max-width: calc(100% - 20px);
			padding-left: 10px;
			padding-right: 10px;
		}

		h1 {
			margin: 20px auto;
			max-width: calc(100% - 20px);
			font-size: 18px;
			font-family: Arial, Helvetica, sans-serif;
		}
	</style>

	<script>
		function delay(ms) {
			return new Promise(resolve => setTimeout(resolve, ms));
		}

		function createEntity(entity, name) {
			return new Promise(resolve => {
				BX24.callMethod('entity.add', { ENTITY: entity, NAME: name, ACCESS: { U1: 'W', AU: 'W' } }, resolve);
			});
		}

		function addProperty(entity, property, name, type) {
			return new Promise(resolve => {
				BX24.callMethod('entity.item.property.add', { ENTITY: entity, PROPERTY: property, NAME: name, TYPE: type }, resolve);
			});
		}

		async function installApp() {
			const steps = [
				{ task: () => createEntity('notes', 'Заметки'), delay: 200 },
				...[
					['title', 'Заголовок', 'S'],
					['content', 'Содержимое', 'S'],
					['created_date', 'Дата создания', 'S'],
					['updated_date', 'Дата обновления', 'S'],
					['author_id', 'ID автора', 'N'],
					['tags', 'Теги', 'S'],
					['folder_id', 'ID папки', 'N'],
					['is_pinned', 'Закреплено', 'S'],
				].map(([p, n, t]) => ({ task: () => addProperty('notes', p, n, t), delay: 200 })),
				{ task: () => createEntity('folders', 'Папки'), delay: 200 },
				...[
					['created_date', 'Дата создания', 'S'],
					['author_id', 'ID автора', 'N'],
				].map(([p, n, t]) => ({ task: () => addProperty('folders', p, n, t), delay: 200 })),
			];

			let progress = 0;
			const totalSteps = steps.length;
			const progressBar = document.getElementById('progress-bar');

			for (const { task, delay: wait } of steps) {
				await task();
				progress++;
				progressBar.style.width = `${(progress / totalSteps) * 100}%`;
				progressBar.innerText = `${Math.round((progress / totalSteps) * 100)}%`;
				if (wait) await delay(wait);
			}

			BX24.installFinish();
		}

		BX24.init(() => installApp());
	</script>
</head>

<body>
	<h1>Установка приложения "Заметки":</h1>
	<div id="progress-container">
		<div id="progress-bar">0%</div>
	</div>
</body>