export interface UploadFormProps {
  token: string;
  locationName: string | null;
  taskDescription: string | null;
}

export function UploadForm({ token, locationName, taskDescription }: UploadFormProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md w-full bg-white text-slate-900 rounded-xl shadow-lg p-8 border border-gray-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">KitchenCompliance</h1>
          <p className="text-sm text-gray-500 mt-1">Prześlij dokument protokołu</p>
        </div>

        <form action="/api/contractor-upload" method="POST" encType="multipart/form-data" className="space-y-4">
          <input type="hidden" name="token" value={token} />

          {locationName && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg space-y-2">
              <div>
                <span className="block text-xs font-semibold text-blue-600 uppercase tracking-wider">Lokalizacja</span>
                <span className="text-sm font-medium text-blue-900">{locationName}</span>
              </div>
              {taskDescription && (
                <div>
                  <span className="block text-xs font-semibold text-blue-600 uppercase tracking-wider">Opis zlecenia</span>
                  <span className="text-sm text-blue-800">{taskDescription}</span>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tytuł protokołu
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="np. Tytuł protokołu"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Plik PDF
            </label>
            <input
              type="file"
              name="file"
              required
              accept="application/pdf"
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            Wyślij
          </button>
        </form>
      </div>
    </div>
  );
}
