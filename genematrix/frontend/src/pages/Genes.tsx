import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { genesService } from '@/services'
import { Card, CardHeader, CardBody, Badge, Input, Button } from '@/components/ui'
import { Search, BookOpen, ExternalLink, Loader } from 'lucide-react'

export function Genes() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGene, setSelectedGene] = useState<string | null>(null)

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['geneSearch', searchQuery],
    queryFn: () => genesService.search(searchQuery),
    enabled: searchQuery.length >= 2,
  })

  const { data: geneDetails } = useQuery({
    queryKey: ['gene', selectedGene],
    queryFn: () => genesService.get(selectedGene!),
    enabled: !!selectedGene,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Gene Browser</h1>
        <p className="text-text-secondary">Search and explore genes from the reference genome</p>
      </div>

      <form className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Input
              placeholder="Search by gene symbol (e.g., BRCA1, TP53)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12"
            />
            <Search className="w-5 h-5 text-text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <Button type="button" disabled={searchQuery.length < 2}>
            {isSearching ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold">Search Results</h2>
              {searchResults?.data.results && (
                <Badge variant="green">{searchResults.data.results.length} found</Badge>
              )}
            </CardHeader>
            <CardBody className="p-0">
              <div className="divide-y divide-border/30">
                {!searchQuery ? (
                  <div className="px-6 py-12 text-center text-text-muted">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Enter a gene symbol to search</p>
                  </div>
                ) : isSearching ? (
                  <div className="px-6 py-12 text-center text-text-muted">
                    <Loader className="w-8 h-8 mx-auto mb-3 animate-spin" />
                    <p>Searching...</p>
                  </div>
                ) : searchResults?.data.results.length === 0 ? (
                  <div className="px-6 py-12 text-center text-text-muted">
                    <p>No genes found matching "{searchQuery}"</p>
                  </div>
                ) : (
                  searchResults?.data.results.map((gene) => (
                    <div
                      key={gene.id}
                      onClick={() => setSelectedGene(gene.symbol)}
                      className="px-6 py-4 hover:bg-accent-green/5 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-heading font-semibold text-accent-green">
                            {gene.symbol}
                          </div>
                          <div className="text-sm text-text-secondary">{gene.name}</div>
                        </div>
                        <div className="text-right text-xs text-text-muted">
                          <div>chr{gene.chromosome}:{gene.start.toLocaleString()}-{gene.end.toLocaleString()}</div>
                          <div className="mt-1">
                            <Badge variant={gene.strand === '+' ? 'green' : 'red'} className="text-xs">
                              {gene.strand} strand
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        <div>
          {geneDetails ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-heading font-semibold">{geneDetails.data.symbol}</h2>
                <a
                  href={`https://www.genecards.org/cgi-bin/cardsearch.pl?search=${geneDetails.data.symbol}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-blue hover:underline text-sm flex items-center gap-1"
                >
                  <ExternalLink className="w-4 h-4" />
                  GeneCards
                </a>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-text-muted uppercase tracking-wide">Gene Name</div>
                    <div className="text-text-primary">{geneDetails.data.name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted uppercase tracking-wide">Location</div>
                    <div className="font-mono text-sm">
                      chr{geneDetails.data.chromosome}:{geneDetails.data.start.toLocaleString()}-{geneDetails.data.end.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted uppercase tracking-wide">Strand</div>
                    <Badge variant={geneDetails.data.strand === '+' ? 'green' : 'red'}>
                      {geneDetails.data.strand} strand
                    </Badge>
                  </div>
                  {geneDetails.data.description && (
                    <div>
                      <div className="text-xs text-text-muted uppercase tracking-wide">Description</div>
                      <div className="text-sm text-text-secondary">{geneDetails.data.description}</div>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody className="text-center py-12 text-text-muted">
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Select a gene to view details</p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}