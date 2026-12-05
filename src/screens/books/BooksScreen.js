import * as React from 'react';
import { Alert } from 'react-native';
import { t, isRTL } from '@/locales/i18n';
import {
  getBooksCatalog, loadBookAsync,
  getLastRead, getBookmarks, setBookmarks,
} from '@/utils/books/BooksLibrary';
import BooksDownloader from '@/utils/books/BooksDownloader';
import { loadBooksSettings, setBooksSettings, subscribeBooksSettings } from '@/utils/books/BooksSettings';
import { useBookDownloads } from '@/hooks/useBookDownloads';
import BooksLibrary from '@/components/books/BooksLibrary';
import BookReader from '@/components/books/BookReader';
import BookInfoScreen from '@/screens/books/BookInfoScreen';

export default function BooksScreen({ navigation, route }) {
  const lang = isRTL() ? 'ar' : 'en';
  const catalog = React.useMemo(() => getBooksCatalog(), []);
  const { bookId, view, entry } = route?.params || {};
  const infoBook = catalog.find(item => item.id === bookId);
  const requestedIndex = Number(entry) - 1;
  const [book, setBook] = React.useState(null);
  const [bookmarks, setLocalBookmarks] = React.useState([]);
  const [settings, setSettings] = React.useState(null);
  const [initialIndex, setInitialIndex] = React.useState(0);

  const { dlState, isReady } = useBookDownloads(catalog);

  React.useEffect(() => {
    loadBooksSettings().then(setSettings);
    return subscribeBooksSettings(setSettings);
  }, []);

  const openBook = id => navigation.setParams({ bookId: id, view: 'read', entry: undefined });
  const openInfo = item => navigation.setParams({ bookId: item.id, view: undefined, entry: undefined });
  const closeBook = () => navigation.setParams({ bookId: undefined, view: undefined, entry: undefined });

  React.useEffect(() => {
    let active = true;
    setBook(null);
    if (infoBook && view === 'read') {
      (async () => {
        const loaded = await loadBookAsync(infoBook.id);
        if (!active) return;
        if (!loaded) {
          openInfo(infoBook);
          return;
        }
        const [last, bm] = await Promise.all([getLastRead(infoBook.id), getBookmarks(infoBook.id)]);
        if (!active) return;
        setInitialIndex(Math.max(0, Math.min(loaded.entries.length - 1, last)));
        setLocalBookmarks(bm);
        setBooksSettings({ lastBookId: infoBook.id });
        setBook(loaded);
      })();
    }
    return () => { active = false; };
  }, [infoBook, view]);

  const hasLinkedEntry = Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < (book?.entries.length || 0);
  React.useEffect(() => {
    if (view === 'read' && book && book.id === bookId && !hasLinkedEntry && book.entries.length) {
      navigation.setParams({ entry: initialIndex + 1 });
    }
  }, [book, bookId, view, initialIndex, hasLinkedEntry, navigation]);

  const onInfoDownload = React.useCallback(() => {
    if (infoBook) BooksDownloader.start(infoBook);
  }, [infoBook]);

  const onInfoCancel = React.useCallback(() => {
    if (infoBook) BooksDownloader.cancel(infoBook.id);
  }, [infoBook]);

  const onInfoRemove = React.useCallback(() => {
    if (!infoBook) return;
    const name = lang === 'ar' ? infoBook.nameAr : infoBook.nameEn;
    Alert.alert(name, t('books.removeConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('books.remove'), style: 'destructive', onPress: () => BooksDownloader.uninstall(infoBook.id) },
    ]);
  }, [infoBook, lang]);

  const continueBook = React.useMemo(() => {
    const id = settings?.lastBookId;
    if (!id) return null;
    const meta = catalog.find((b) => b.id === id);
    if (!meta) return null;
    return isReady(meta) ? meta : null;
  }, [settings?.lastBookId, catalog, isReady]);

  const toggleBookmark = React.useCallback((index) => {
    if (!book) return;
    const exists = bookmarks.includes(index);
    const next = exists ? bookmarks.filter((i) => i !== index) : [...bookmarks, index];
    setLocalBookmarks(next);
    setBookmarks(book.id, next);
  }, [book, bookmarks]);

  if (!infoBook) {
    return (
      <BooksLibrary
        navigation={navigation}
        catalog={catalog}
        dlState={dlState}
        isReady={isReady}
        continueBook={continueBook}
        onOpenBook={openBook}
        onOpenInfo={openInfo}
      />
    );
  }

  if (view !== 'read' || book?.id !== bookId) {
    return (
      <BookInfoScreen
        book={infoBook}
        dlState={infoBook ? dlState[infoBook.id] : null}
        navigation={navigation}
        onBack={closeBook}
        onRead={() => openBook(infoBook.id)}
        onDownload={onInfoDownload}
        onCancel={onInfoCancel}
        onRemove={onInfoRemove}
      />
    );
  }

  return (
    <BookReader
      navigation={navigation}
      book={book}
      bookmarks={bookmarks}
      onToggleBookmark={toggleBookmark}
      settings={settings}
      initialIndex={hasLinkedEntry ? requestedIndex : initialIndex}
      onPositionChange={index => navigation.setParams({ entry: index + 1 })}
      onClose={closeBook}
    />
  );
}
