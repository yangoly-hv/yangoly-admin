import {defineField, defineType} from 'sanity'
import {
  AutoSlugFromLocalizedStringInput,
  isUniqueDocumentSlug,
  slugifyDocumentValue,
  sourceFromLocalizedString,
} from './objects/autoSlug'
import {CollectionImageInput} from './objects/CollectionImageInput'
import {validateCollectionImageCrop} from './objects/collectionImageCrop'
import {extractMonobankLongJarId, isMonobankLongJarId} from './objects/monobankLongJarId'
import {MonobankLongJarIdInput} from './objects/MonobankLongJarIdInput'
import {parseMonobankJarUrl} from './objects/monobankJarUrl'
import {formatIsoDate, kyivToday} from './objects/kyivDate'

type CollectionDocument = {
  title?: {
    en?: string
    uk?: string
  }
}

export default defineType({
  name: 'collection',
  title: 'Збори',
  type: 'document',
  groups: [
    {name: 'main', title: 'Збір', default: true},
    {name: 'money', title: 'Банка та сума'},
    {name: 'publish', title: 'Показ на сайті'},
  ],
  fields: [
    defineField({
      name: 'isActive',
      title: 'Збір активний',
      type: 'boolean',
      group: ['main', 'publish'],
      description:
        'Увімкнено — збір показується на головній і на сторінці «Актуальні збори». Вимкніть, щоб завершити збір вручну (запис залишиться в адмінці).',
      initialValue: true,
      options: {layout: 'switch'},
    }),
    defineField({
      name: 'endDate',
      title: 'Дата завершення',
      type: 'date',
      group: ['main', 'publish'],
      description:
        'Збір показується на сайті до цього дня включно, а наступного дня зникає автоматично. Залиште порожнім, якщо збір безстроковий.',
      options: {dateFormat: 'DD.MM.YYYY'},
    }),
    defineField({
      name: 'title',
      title: 'Назва збору',
      type: 'localizedString',
      group: 'main',
      validation: (rule) => rule.required(),
      components: {
        input: AutoSlugFromLocalizedStringInput,
      },
    }),
    defineField({
      name: 'slug',
      title: 'Посилання (slug)',
      type: 'slug',
      group: 'main',
      description:
        'Пряме посилання на збір: angelsua.org/uk/fundraisers#slug. Заповнюється автоматично з назви.',
      validation: (rule) => rule.required(),
      options: {
        source: (doc) => sourceFromLocalizedString((doc as CollectionDocument).title),
        slugify: (input) => slugifyDocumentValue(input).slice(0, 96),
        isUnique: isUniqueDocumentSlug,
        maxLength: 96,
      },
    }),
    defineField({
      name: 'description',
      title: 'Опис збору',
      type: 'localizedBlockContent',
      group: 'main',
      description:
        'На головній показується перший абзац, на сторінці «Актуальні збори» — весь текст.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Фото збору',
      type: 'image',
      group: 'main',
      options: {
        hotspot: true,
      },
      components: {
        input: CollectionImageInput,
      },
      validation: (rule) => [
        rule.custom(validateCollectionImageCrop),
        rule
          .custom((value: {asset?: unknown} | undefined) =>
            value?.asset ? true : 'Без фото картка збору виглядає порожньою — додайте фото'
          )
          .warning(),
      ],
    }),
    defineField({
      name: 'monobankJarUrl',
      title: 'Посилання на банку Monobank',
      type: 'url',
      group: 'money',
      description:
        'Посилання виду https://send.monobank.ua/jar/… — на нього веде кнопка «Підтримати збір».',
      validation: (rule) =>
        rule.uri({scheme: ['http', 'https'], allowRelative: false}).custom((value: unknown) => {
          if (value == null || value === '') return 'Вставте посилання на банку Monobank'
          return parseMonobankJarUrl(value)
            ? true
            : 'Очікується посилання виду https://send.monobank.ua/jar/…'
        }),
    }),
    defineField({
      name: 'monobankLongJarId',
      title: 'Monobank longJarId (живий прогрес)',
      type: 'string',
      group: 'money',
      description:
        'Необовʼязково. Якщо вказати — «Зібрано» і мета підтягуються з банки автоматично. Можна вставити сам id або натиснути «Вставити URL» і вставити посилання віджета з longJarId=…',
      components: {
        input: MonobankLongJarIdInput,
      },
      validation: (rule) =>
        rule.custom((value) => {
          if (value == null || value === '') return true
          const extracted = extractMonobankLongJarId(value)
          if (!extracted) {
            return 'Очікується longJarId або URL віджета з параметром longJarId'
          }
          if (!isMonobankLongJarId(value.trim())) {
            return 'Натисніть «Вставити URL» або вставте посилання в поле — збережіть лише витягнутий longJarId'
          }
          return true
        }),
    }),
    defineField({
      name: 'amount',
      title: 'Мета збору, грн',
      type: 'number',
      group: 'money',
      description: 'Якщо в банці Monobank встановлена ціль і вказано longJarId, на сайті показується ціль з банки.',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'amountCollected',
      title: 'Зібрано, грн',
      type: 'number',
      group: 'money',
      description:
        'Показується, коли longJarId не вказано. Збільшується автоматично після оплат WayForPay, можна виправити вручну.',
      initialValue: 0,
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'main',
      title: 'Закріпити першим',
      type: 'boolean',
      group: 'publish',
      description: 'Закріплені збори показуються вище за інші.',
      initialValue: false,
      options: {layout: 'switch'},
    }),
    defineField({
      name: 'sortOrder',
      title: 'Порядок показу',
      type: 'number',
      group: 'publish',
      description: 'Менше число — вище в списку. Якщо однакове або порожнє — новіші збори вище.',
    }),
  ],
  orderings: [
    {
      title: 'Порядок показу на сайті',
      name: 'siteOrder',
      by: [
        {field: 'main', direction: 'desc'},
        {field: 'sortOrder', direction: 'asc'},
        {field: '_createdAt', direction: 'desc'},
      ],
    },
    {
      title: 'Дата завершення',
      name: 'endDateAsc',
      by: [{field: 'endDate', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'title.uk',
      media: 'image',
      isActive: 'isActive',
      endDate: 'endDate',
      main: 'main',
    },
    prepare({title, media, isActive, endDate, main}) {
      const expired = typeof endDate === 'string' && endDate < kyivToday()
      const status =
        isActive === false
          ? 'Завершено вручну'
          : expired
            ? `Завершено ${formatIsoDate(endDate)}`
            : endDate
              ? `Активний · до ${formatIsoDate(endDate)}`
              : 'Активний · безстроковий'
      return {
        title: `${main ? '📌 ' : ''}${title || 'Без назви'}`,
        subtitle: status,
        media,
      }
    },
  },
})
