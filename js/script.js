const carSelect = document.querySelector('#car-select');
const statusMessage = document.querySelector('#status');
const carInfo = document.querySelector('#car-info');
const carName = document.querySelector('#car-name');
const carPrice = document.querySelector('#car-price');
let cars = [];

async function loadCars() {
	carSelect.disabled = true;
	carInfo.hidden = true;
	statusMessage.textContent = 'Загрузка списка автомобилей…';
	statusMessage.classList.remove('status--error');

	try {
		const response = await fetch('cars.json');

		if (!response.ok) {
			throw new Error('Не удалось загрузить список автомобилей.');
		}

		const data = await response.json();

		if (!Array.isArray(data?.cars) || data.cars.length === 0) {
			throw new Error('Список автомобилей пуст или имеет неверный формат.');
		}

		if (data.cars.some((car) =>
			!car ||
			typeof car.brand !== 'string' ||
			!car.brand.trim() ||
			typeof car.model !== 'string' ||
			!car.model.trim() ||
			typeof car.price !== 'number' ||
			!Number.isFinite(car.price) ||
			car.price < 0
		)) {
			throw new Error('Данные одного или нескольких автомобилей заполнены неверно.');
		}

		cars = data.cars;
		carSelect.replaceChildren(new Option('Выберите авто', ''));
		cars.forEach((car, index) => {
			carSelect.add(new Option(car.brand, String(index)));
		});

		carSelect.disabled = false;
		statusMessage.textContent = '';
	} catch {
		cars = [];
		carSelect.disabled = true;
		carSelect.replaceChildren(new Option('Автомобили недоступны', ''));
		statusMessage.textContent = 'Не удалось загрузить автомобили. Проверьте подключение и обновите страницу.';
		statusMessage.classList.add('status--error');
		carInfo.hidden = true;
	}
}

loadCars();

carSelect.addEventListener('change', () => {
	if (carSelect.value === '') {
		carInfo.hidden = true;
		statusMessage.textContent = '';
		statusMessage.classList.remove('status--error');
		return;
	}

	const selectedIndex = Number(carSelect.value);
	const car = Number.isInteger(selectedIndex) ? cars[selectedIndex] : undefined;

	if (!car) {
		carInfo.hidden = true;
		carSelect.value = '';
		statusMessage.textContent = 'Не удалось найти выбранный автомобиль.';
		statusMessage.classList.add('status--error');
		return;
	}

	carName.textContent = `Авто: ${car.brand} ${car.model}`;
	carPrice.textContent = `Цена: ${new Intl.NumberFormat('ru-RU', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 2,
	}).format(car.price)}`;
	carInfo.hidden = false;
	statusMessage.textContent = '';
	statusMessage.classList.remove('status--error');
});
