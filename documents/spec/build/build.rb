# Builds the web page and the PDF with all specs from the AsciiDoc pages in documents/spec/.
#
#   ruby documents/spec/build/build.rb             writes specification.html and specification.pdf
#   ruby documents/spec/build/build.rb --separate  also writes a document per topic, to out/spec/
#
# Needs Ruby with the Gemfile in this folder, and Python with requirements.txt.
require 'asciidoctor'
require 'base64'
require 'digest'
require 'erb'
require 'fileutils'
require 'tempfile'

BUILD = __dir__
SPECS = File.dirname(BUILD)
SEPARATE = File.expand_path('../../out/spec', SPECS)

# One spec, with its text and history already converted to HTML.
Spec = Struct.new(:code, :title, :status, :revision, :parents, :text, :description, :history, :page)
# A sub-chapter without specs.
Section = Struct.new(:title, :html)
# A chapter of a page, with its sub-chapters or its specs.
Chapter = Struct.new(:id, :title, :sections, :specs)
# One AsciiDoc page. The first chapter is always the Document Overview.
Page = Struct.new(:name, :title, :goal, :chapters) do
  # Returns the Document Overview.
  def overview = chapters.first

  # Returns the chapters that contain specs.
  def spec_chapters = chapters.reject { |chapter| chapter.specs.empty? }

  # Returns the specs of all chapters.
  def specs = chapters.flat_map(&:specs)
end

# Returns the text with the characters that have a meaning in HTML replaced.
def h(text) = ERB::Util.html_escape(text)

# Reads one spec. The first block is the spec, the last is the history, and everything between is the description.
def read_spec(section, page_name)
  text, *description, history = section.blocks.map(&:convert)
  Spec.new(section.id, section.title.sub("#{section.id}: ", ''), section.attr('status'), section.attr('revision'),
           section.attr('parents').split(/,\s*/), text, description.join, history, page_name)
end

# Reads the AsciiDoc page with the given name, without its extension.
def read_page(name)
  doc = Asciidoctor.load_file(File.join(SPECS, "#{name}.adoc"), safe: :safe)
  chapters = doc.sections.map do |section|
    specs, others = section.sections.partition { |sub| sub.id.start_with?('HEX.') }
    Chapter.new(section.id, section.title, others.map { |sub| Section.new(sub.title, sub.content) },
                specs.map { |sub| read_spec(sub, name) })
  end
  Page.new(name, doc.doctitle, doc.attr('goal'), chapters)
end

# Reads the names and meanings of the statuses from the list in README.adoc.
def read_statuses
  doc = Asciidoctor.load_file(File.join(SPECS, 'README.adoc'), safe: :safe)
  doc.find_by(context: :dlist).first.items.to_h { |terms, meaning| [terms.first.text.downcase, meaning.text] }
end

# Returns a file from the build folder as a link that contains the file itself, so that the web page is one file.
def data_uri(file, type) = "data:#{type};base64,#{Base64.strict_encode64(File.binread(File.join(BUILD, file)))}"

# Returns a stylesheet with its fonts included.
def stylesheet(name)
  File.read(File.join(BUILD, name)).gsub(/url\((fonts\/[^)]+)\)/) { "url(#{data_uri(Regexp.last_match(1), 'font/woff2')})" }
end

# Returns a fingerprint of all source text. check_docs.py makes the same one, to find a document that was not rebuilt.
def fingerprint
  sources = Dir[File.join(SPECS, '*.adoc'), File.join(BUILD, '*.{rb,erb,css,js}')].sort_by { |path| File.basename(path) }
  Digest::SHA256.hexdigest(sources.map { |path| File.binread(path).gsub("\r\n", "\n") }.join)
end

# Fills in a template with the variables of the given binding.
# Every template gets its own output buffer, so that one can be used inside another.
def render(template, scope)
  ERB.new(File.read(File.join(BUILD, template)), trim_mode: '-', eoutvar: "@#{template[/\w+/]}").result(scope)
end

# Returns the HTML of one chapter. Without a number, the chapter gets no heading.
def render_chapter(chapter, number, specs, all) = render('chapter.html.erb', binding)

# Returns the web page for one page, or for all pages together when page is the main page.
def render_page(page, main, pages, statuses)
  all = pages.flat_map(&:specs)
  combined = page.equal?(main)
  specs = combined ? all : page.specs
  status_counts = statuses.map { |status, meaning| [status, meaning, specs.count { |spec| spec.status == status }] }
  status_section = Section.new('Status of a spec', render('status.html.erb', binding))
  page.overview.sections.reject! { |section| section.title == status_section.title }
  page.overview.sections << status_section
  html = render('page.html.erb', binding).gsub('href="README.html"', 'href="specification.html"')
  combined ? html.gsub(/href="(#{pages.map(&:name).join('|')})\.html"/, 'href="#\1"') : html
end

# Writes a web page, and a PDF without the links to other web pages.
def write(path, html)
  FileUtils.mkdir_p(File.dirname(path))
  File.binwrite("#{path}.html", html)
  Tempfile.create(['print', '.html']) do |file|
    file.write(html.gsub(/<a href="[\w-]+\.html[^"]*">(.*?)<\/a>/m, '\1'))
    file.flush
    # Without a fixed date, every build gives a different file, even when nothing changed.
    system({ 'SOURCE_DATE_EPOCH' => '0' }, 'weasyprint', '--quiet', file.path, "#{path}.pdf", exception: true)
  end
end

main = read_page('README')
# The table in README.adoc decides which pages are included, and in which order.
names = main.overview.sections.map(&:html).join.scan(/href="([\w-]+)\.html"/).flatten
pages = names.map { |name| read_page(name) }
statuses = read_statuses
document = render_page(main, main, pages, statuses)
write(File.join(SPECS, 'specification'), document)
if ARGV.include?('--separate')
  write(File.join(SEPARATE, 'specification'), document)
  pages.each { |page| write(File.join(SEPARATE, page.name), render_page(page, main, pages, statuses)) }
end
