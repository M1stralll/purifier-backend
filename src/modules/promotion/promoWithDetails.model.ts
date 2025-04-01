export class PromoWithDetails {
  id: number;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  slug: string; // Добавляем поле slug для перехода на акцию
  image: string; // Допустим, у вас есть картинка для акции
  banner: string; // Допустим, баннер

  constructor(promo: any) {
    this.id = promo.id;
    this.title = promo.title;
    this.description = promo.description;
    this.startDate = promo.startDate;
    this.endDate = promo.endDate;
    this.slug = promo.slug; // Инициализируем поле slug
    this.image = promo.image;
    this.banner = promo.banner;
  }

  // Вы можете добавить дополнительные методы, если нужно
}
