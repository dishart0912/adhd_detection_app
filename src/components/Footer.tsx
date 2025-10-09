export default function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-gray-500 flex items-center justify-between">
        <span>© {new Date().getFullYear()} DetectiKid</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-gray-700">About</a>
          <a href="#" className="hover:text-gray-700">Support</a>
          <a href="#" className="hover:text-gray-700">Legal</a>
        </div>
      </div>
    </footer>
  );
}
