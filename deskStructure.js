// deskStructure.js

const singletonTypes = new Set([
  'events',
  'perfomance',
  'aboutFoundation',
  'siteSettings',
]);

const hiddenDocumentTypes = new Set([
  ...singletonTypes,
  'donateOrder',
  'tail',
  'tailContribution',
  'collectionContribution',
  'collection',
]);

// A fundraiser stays on the site through its end date (Kyiv calendar day).
const kyivToday = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Kyiv',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const activeCollectionFilter =
  '_type == "collection" && isActive != false && (!defined(endDate) || endDate >= $today)';
const finishedCollectionFilter =
  '_type == "collection" && (isActive == false || (defined(endDate) && endDate < $today))';

const siteOrder = [
  {field: 'main', direction: 'desc'},
  {field: 'sortOrder', direction: 'asc'},
  {field: '_createdAt', direction: 'desc'},
];

export const myStructure = (S) =>
  S.list()
    .title('Категорії')
    .items([
      S.listItem()
        .title('Налаштування сайту')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
        ),

      S.listItem()
        .title('Збори')
        .schemaType('collection')
        .child(
          S.list()
            .title('Збори')
            .items([
              S.listItem()
                .title('Активні на сайті')
                .schemaType('collection')
                .child(
                  S.documentTypeList('collection')
                    .title('Активні на сайті')
                    .filter(activeCollectionFilter)
                    .params({today: kyivToday()})
                    .defaultOrdering(siteOrder)
                ),
              S.listItem()
                .title('Завершені')
                .schemaType('collection')
                .child(
                  S.documentTypeList('collection')
                    .title('Завершені')
                    .filter(finishedCollectionFilter)
                    .params({today: kyivToday()})
                    .defaultOrdering([{field: 'endDate', direction: 'desc'}])
                ),
              S.listItem()
                .title('Усі збори')
                .schemaType('collection')
                .child(
                  S.documentTypeList('collection')
                    .title('Усі збори')
                    .defaultOrdering(siteOrder)
                ),
            ])
        ),

      S.listItem()
        .title('Заходи')
        .child(S.document().schemaType('events').documentId('events')),

      S.listItem()
        .title('Цифри роботи нашого фонду')
        .child(
          S.document()
            .schemaType('perfomance')
            .documentId('perfomance')
        ),

      S.listItem()
        .title('Про благодійний фонд')
        .child(
          S.document()
            .schemaType('aboutFoundation')
            .documentId('aboutFoundation')
        ),

      S.listItem()
        .title('Хвостики')
        .schemaType('tail')
        .child(
          S.list()
            .title('Хвостики')
            .items([
              S.listItem()
                .title('Усі хвостики')
                .schemaType('tail')
                .child(
                  S.documentTypeList('tail')
                    .title('Усі хвостики')
                    .defaultOrdering([{field: '_createdAt', direction: 'desc'}])
                ),
              S.listItem()
                .title('З цільовими донатами')
                .schemaType('tail')
                .child(
                  S.documentTypeList('tail')
                    .title('З цільовими донатами')
                    .filter('_type == "tail" && amountCollected > 0')
                    .defaultOrdering([{field: 'amountCollected', direction: 'desc'}])
                ),
            ])
        ),

      // Важное: исключаем singleton-документы и служебные типы из списка всех типов
      ...S.documentTypeListItems().filter(
        (item) => !hiddenDocumentTypes.has(item.getId())
      ),
    ]);
