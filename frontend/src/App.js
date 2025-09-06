import React, { useState, useCallback, useMemo } from 'react';
import { Search, ExternalLink, Filter, FileText, Globe, Link2, ChevronRight, ArrowLeft, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Page Selection component
const PageSelection = ({ matchingPages, onSelectPage, onBack, searchQuery, loading }) => {
  const [filterText, setFilterText] = useState('');

  const filteredPages = useMemo(() => {
    if (!filterText) return matchingPages;
    return matchingPages.filter(page =>
      page.url.toLowerCase().includes(filterText.toLowerCase())
    );
  }, [matchingPages, filterText]);

  const highlightText = (text, query) => {
    if (!query || !text) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) =>
      regex.test(part) ?
        <mark key={index} className="bg-yellow-200 px-1 rounded">{part}</mark> :
        part
    );
  };

  if (loading) {
    return (
      <div className="mt-6 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Searching for pages...</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to search
        </button>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">
            Found {matchingPages.length} pages matching "{searchQuery}"
          </h2>
          <p className="text-blue-700">
            Select a page below to see all the pages that link to it:
          </p>
        </div>

        {matchingPages.length > 10 && (
          <div className="mb-4">
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter pages..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        {filteredPages.map((page, index) => (
          <div
            key={index}
            className="border rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onSelectPage(page.url)}
          >
            <div className="p-4 flex items-center justify-between">
              <div className="flex-1">
                <div className="text-blue-600 hover:text-blue-800 font-medium break-all">
                  {highlightText(page.url, searchQuery)}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  Referenced {page.count} time{page.count !== 1 ? 's' : ''} as target
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>
          </div>
        ))}
      </div>

      {filteredPages.length === 0 && filterText && (
        <div className="text-center py-8">
          <p className="text-gray-600">No pages match your filter "{filterText}"</p>
        </div>
      )}
    </div>
  );
};

// PageLinks component for displaying backlinks
const PageLinks = ({ results, selectedPage, onBack, loading }) => {
  const [filterType, setFilterType] = useState('all');
  const [followFilter, setFollowFilter] = useState('all');

  const filteredResults = useMemo(() => {
    return results.filter(link => {
      const typeMatch = filterType === 'all' ||
        (filterType === 'internal' && link.intern) ||
        (filterType === 'external' && !link.intern);

      const followMatch = followFilter === 'all' ||
        (followFilter === 'follow' && link.follow) ||
        (followFilter === 'nofollow' && !link.follow);

      return typeMatch && followMatch;
    });
  }, [results, filterType, followFilter]);

  const groupedResults = useMemo(() => {
    const grouped = {};
    filteredResults.forEach(link => {
      if (!grouped[link.origin]) {
        grouped[link.origin] = [];
      }
      grouped[link.origin].push(link);
    });
    return grouped;
  }, [filteredResults]);

  const getStatusColor = (status) => {
    if (!status) return 'text-gray-500';
    if (status >= 200 && status < 300) return 'text-green-600';
    if (status >= 300 && status < 400) return 'text-yellow-600';
    if (status >= 400) return 'text-red-600';
    return 'text-gray-500';
  };

  const exportToExcel = () => {
    const worksheetData = results.map(link => ({
      Origin: link.origin,
      Target: link.target,
      AnchorText: link.anchor || 'No anchor text',
      Type: link.intern ? 'Internal' : 'External',
      Follow: link.follow ? 'Follow' : 'No Follow',
      Status: link.target_status || 'N/A'
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Backlinks');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, `backlinks-${selectedPage.split('/').pop() || 'export'}.xlsx`);
  };

  if (loading) {
    return (
      <div className="mt-6 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Finding backlinks...</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to page selection
        </button>

        <div className="bg-green-50 p-4 rounded-lg mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-green-900 mb-2">
              Pages linking to: {selectedPage}
            </h2>
            <p className="text-green-700">
              Found {results.length} link{results.length !== 1 ? 's' : ''} from {Object.keys(groupedResults).length} page{Object.keys(groupedResults).length !== 1 ? 's' : ''}
            </p>
          </div>

          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            Download Excel
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filters:</span>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-1 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Links</option>
          <option value="internal">Internal Only</option>
          <option value="external">External Only</option>
        </select>

        <select
          value={followFilter}
          onChange={(e) => setFollowFilter(e.target.value)}
          className="px-3 py-1 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Follow Types</option>
          <option value="follow">Follow</option>
          <option value="nofollow">No Follow</option>
        </select>

        <div className="ml-auto text-sm text-gray-600">
          {filteredResults.length} links shown
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedResults).map(([origin, links]) => (
          <div key={origin} className="border rounded-lg bg-white shadow-sm">
            <div className="border-b bg-gray-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-600" />
                <h3 className="font-medium text-gray-900">Page that links to your target:</h3>
              </div>
              <a
                href={origin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline break-all mt-1 block"
              >
                {origin}
              </a>
              <div className="text-sm text-gray-600 mt-1">
                {links.length} link{links.length !== 1 ? 's' : ''} to your target
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-700">Anchor Text</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-700">Type</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-700">Follow</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link, index) => (
                    <tr key={index} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3 max-w-xs">
                        <div className="truncate" title={link.anchor}>
                          {link.anchor || <span className="text-gray-400 italic">No anchor text</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          link.intern ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {link.intern ? <FileText className="h-3 w-3" /> : <ExternalLink className="h-3 w-3" />}
                          {link.intern ? 'Internal' : 'External'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          link.follow ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {link.follow ? 'Follow' : 'No Follow'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`font-medium ${getStatusColor(link.target_status)}`}>
                          {link.target_status || 'N/A'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Main App component
const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [matchingPages, setMatchingPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [backlinks, setBacklinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('search'); // 'search', 'select', 'results'

  // First step: Find all pages containing the search term
  const findMatchingPages = useCallback(async (query) => {
    if (!query.trim()) {
      setMatchingPages([]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Use API endpoint instead of processing file client-side
      const response = await fetch(`/api/search/${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `API Error: ${response.status}`);
      }

      const data = await response.json();
      
      setMatchingPages(data.pages);
      setCurrentStep('select');

      console.log(`✅ Found ${data.pages.length} pages in ${data.processingTimeMs}ms`);

    } catch (err) {
      console.error('Error finding matching pages:', err);
      setError(`Error searching for pages: ${err.message}. Make sure the backend server is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  // Second step: Find backlinks for selected page
  const findBacklinks = useCallback(async (targetUrl) => {
    setLoading(true);
    setError('');

    try {
      // Use API endpoint instead of processing file client-side
      const response = await fetch(`/api/backlinks?target=${encodeURIComponent(targetUrl)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `API Error: ${response.status}`);
      }

      const data = await response.json();
      
      setBacklinks(data.backlinks);
      setSelectedPage(targetUrl);
      setCurrentStep('results');

      console.log(`✅ Found ${data.backlinks.length} backlinks in ${data.processingTimeMs}ms`);

    } catch (err) {
      console.error('Error finding backlinks:', err);
      setError(`Error finding backlinks: ${err.message}. Make sure the backend server is running.`);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(async (e) => {
    if (e) e.preventDefault();
    await findMatchingPages(searchQuery);
  }, [searchQuery, findMatchingPages]);

  const handleInputChange = useCallback((e) => {
    setSearchQuery(e.target.value);
    if (!e.target.value.trim()) {
      setMatchingPages([]);
      setBacklinks([]);
      setCurrentStep('search');
    }
  }, []);

  const handleSelectPage = useCallback((pageUrl) => {
    findBacklinks(pageUrl);
  }, [findBacklinks]);

  const handleBackToSearch = useCallback(() => {
    setCurrentStep('search');
    setMatchingPages([]);
    setBacklinks([]);
    setSelectedPage(null);
    setSearchQuery('');
    setError('');
  }, []);

  const handleBackToSelection = useCallback(() => {
    setCurrentStep('select');
    setBacklinks([]);
    setSelectedPage(null);
    setError('');
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Link2 className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Website Link Explorer</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Enter a URL or partial URL to discover who links to it. Fast server-side processing for large datasets.
          </p>
        </div>

        {currentStep === 'search' && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleInputChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                  placeholder="Enter URL or partial URL (e.g., /cameras/eos-r1/)"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading || !searchQuery.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? 'Searching...' : 'Find Pages'}
              </button>
            </div>

            {loading && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                  <span className="text-sm text-blue-700 font-medium">Processing large dataset...</span>
                </div>
                <p className="text-xs text-blue-600 mt-2 text-center">
                  This may take a moment for the first search
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 text-red-600">⚠️</div>
                  <p className="text-red-700 font-medium">Error:</p>
                </div>
                <p className="text-red-600 mt-1">{error}</p>

                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-blue-700 font-medium mb-2">💡 Solutions:</p>
                  <div className="text-sm text-blue-600 space-y-1">
                    <p><strong>1.</strong> Make sure the backend server is running on port 3001</p>
                    <p><strong>2.</strong> Check that your <code className="bg-blue-100 px-1 rounded">links.jsonl</code> file is in the backend directory</p>
                    <p><strong>3.</strong> Try running: <code className="bg-blue-100 px-1 rounded">npm start</code> in the backend folder</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'select' && (
          <PageSelection
            matchingPages={matchingPages}
            onSelectPage={handleSelectPage}
            onBack={handleBackToSearch}
            searchQuery={searchQuery}
            loading={loading}
          />
        )}

        {currentStep === 'results' && (
          <PageLinks
            results={backlinks}
            selectedPage={selectedPage}
            onBack={handleBackToSelection}
            loading={loading}
          />
        )}

        {currentStep === 'select' && !loading && matchingPages.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="h-16 w-16 mx-auto mb-4 text-gray-300">
              <Search className="h-full w-full" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No pages found</h3>
            <p className="text-gray-600">
              No pages found matching "{searchQuery}". Try a different search term or use a partial URL.
            </p>
          </div>
        )}

        {currentStep === 'results' && !loading && backlinks.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="h-16 w-16 mx-auto mb-4 text-gray-300">
              <Link2 className="h-full w-full" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No backlinks found</h3>
            <p className="text-gray-600">
              No pages found that link to "{selectedPage}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;