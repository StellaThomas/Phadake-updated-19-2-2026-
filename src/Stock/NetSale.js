import { useEffect, useState, useRef } from "react";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import {
  Box,
  Paper,
  Typography,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Stack,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogActions
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

export default function NetSale() {

  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);

  /* ================= FINANCIAL YEAR ================= */

  const getFinancialYear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    let startYear = month >= 4 ? year : year - 1;
    let endYear = startYear + 1;

    return {
      start: `${startYear}-04-01`,
      end: `${endYear}-03-31`
    };
  };

  const fy = getFinancialYear();

  /* ================= STATE ================= */

  const [startDate, setStartDate] = useState(fy.start);
  const [endDate, setEndDate] = useState(fy.end);

  const [partyMode, setPartyMode] = useState("all");
  const [standardMode, setStandardMode] = useState("all");
  const [groupMode, setGroupMode] = useState("all");

  const [accounts, setAccounts] = useState([]);
  const [standards, setStandards] = useState([]);
  const [groups, setGroups] = useState([]);
  const [cities, setCities] = useState([]);

  const [selectedParty, setSelectedParty] = useState(null);
  const [selectedStandard, setSelectedStandard] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);

  const [bookCode, setBookCode] = useState("");
  const [bookList, setBookList] = useState([]);

  const [salesReturnDialog, setSalesReturnDialog] = useState(false);
  const [authorDialog, setAuthorDialog] = useState(false);
  const [royaltyDialog, setRoyaltyDialog] = useState(false);

  const [includeSalesReturn, setIncludeSalesReturn] = useState(false);
  const [printAuthorName, setPrintAuthorName] = useState(false);
  const [onlyRoyaltyBooks, setOnlyRoyaltyBooks] = useState(false);

  /* ================= FETCH APIs ================= */

  useEffect(() => {
    axios.get("https://publication.microtechsolutions.net.in/php/Accountget.php")
      .then(res => setAccounts(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/Standardget.php")
      .then(res => setStandards(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/BookGroupget.php")
      .then(res => setGroups(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/Cityget.php")
      .then(res => setCities(res.data || []));
  }, []);

  /* ================= BOOK SEARCH ================= */

  const handleBookSearch = async () => {
    if (!bookCode) return;

    try {
      const res = await axios.get(
        `https://publication.microtechsolutions.net.in/php/Bookcodeget.php?BookCode=${bookCode}`
      );

      setBookList(res.data || []);
    } catch (error) {
      console.error("Book Search Error:", error);
    }
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") handleBookSearch();
  };

  /* ================= PRINT FLOW ================= */

  const handlePrint = () => {
    setSalesReturnDialog(true);
  };

  const proceedPrint = async () => {
    setPrinting(true);

    setTimeout(async () => {
      try {
        const element = reportRef.current;
        if (!element) return;

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4");

        pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
        window.open(pdf.output("bloburl"), "_blank");

      } catch (error) {
        console.error("PDF Error:", error);
      } finally {
        setPrinting(false);
      }
    }, 500);
  };

  const sectionBox = {
    border: "1px solid #dcdcdc",
    borderRadius: 2,
    p: 1.5,
    mb: 2,
    background: "#ffffff"
  };

  return (
    <Box sx={{ p: 2, bgcolor: "#f4f6f9", minHeight: "100vh" }}>

      <Typography variant="h6" mb={2} fontWeight={600}>
        Net Sale
      </Typography>

      {/* ================= PERIOD ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>Period</Typography>
        <Stack direction="row" spacing={2}>
          <TextField type="date" size="small"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)} />
          <TextField type="date" size="small"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)} />
        </Stack>
      </Paper>

      {/* ================= PARTY ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>Party</Typography>
        <Stack direction="row" spacing={2}>
          <RadioGroup row value={partyMode}
            onChange={(e) => setPartyMode(e.target.value)}>
            <FormControlLabel value="all" control={<Radio />} label="All Parties" />
            <FormControlLabel value="selected" control={<Radio />} label="Selected Party" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={accounts}
              getOptionLabel={(o) => o.AccountName || ""}
              value={selectedParty}
              onChange={(e, v) => setSelectedParty(v)}
              renderInput={(params) =>
                <TextField {...params} size="small" placeholder="Select Party" />}
            />
          </Box>
        </Stack>
      </Paper>

      {/* ================= BOOK STANDARD ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>Book Standard</Typography>
        <Stack direction="row" spacing={2}>
          <RadioGroup row value={standardMode}
            onChange={(e) => setStandardMode(e.target.value)}>
            <FormControlLabel value="all" control={<Radio />} label="All" />
            <FormControlLabel value="selected" control={<Radio />} label="Selected" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={standards}
              getOptionLabel={(o) => o.StandardName || ""}
              value={selectedStandard}
              onChange={(e, v) => setSelectedStandard(v)}
              renderInput={(params) =>
                <TextField {...params} size="small" placeholder="Select Standard" />}
            />
          </Box>
        </Stack>
      </Paper>

      {/* ================= BOOK GROUP ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>Book Group</Typography>
        <Stack direction="row" spacing={2}>
          <RadioGroup row value={groupMode}
            onChange={(e) => setGroupMode(e.target.value)}>
            <FormControlLabel value="all" control={<Radio />} label="All Group" />
            <FormControlLabel value="selected" control={<Radio />} label="Selected Group" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={groups}
              getOptionLabel={(o) => o.BookGroupName || ""}
              value={selectedGroup}
              onChange={(e, v) => setSelectedGroup(v)}
              renderInput={(params) =>
                <TextField {...params} size="small" placeholder="Select Book Group" />}
            />
          </Box>
        </Stack>
      </Paper>

      {/* ================= DISTRICT ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>District</Typography>
        <Autocomplete
          fullWidth
          options={cities}
          getOptionLabel={(o) => o.CityName || ""}
          value={selectedCity}
          onChange={(e, v) => setSelectedCity(v)}
          renderInput={(params) =>
            <TextField {...params} size="small" placeholder="Select District" />}
        />
      </Paper>

      {/* ================= BOOK SELECTION ================= */}
      <Paper sx={sectionBox}>
        <Typography mb={1} fontWeight={600}>Book Selection</Typography>

        <TextField
          size="small"
          fullWidth
          placeholder="Enter Book Code"
          value={bookCode}
          onChange={(e) => setBookCode(e.target.value)}
          onKeyDown={handleEnter}
        />

        <Box mt={1} sx={{
          border: "1px solid #999",
          height: 150,
          overflowY: "auto",
          fontSize: "12px"
        }}>
          <table width="100%" border="1" cellSpacing="0">
            <thead>
              <tr>
                <th>Book Code</th>
                <th>Book Name</th>
              </tr>
            </thead>
            <tbody>
              {bookList.map((book, index) => (
                <tr key={index}>
                  <td>{book.BookCode}</td>
                  <td>{book.BookName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Paper>

      {/* ================= BUTTONS ================= */}
      <Stack direction="row" spacing={3} justifyContent="center" mt={3}>
        <Button variant="contained"
          startIcon={<PrintIcon />}
          sx={{ px: 4 }}
          onClick={handlePrint}>
          PRINT REPORT
        </Button>

        <Button variant="contained"
          color="error"
          startIcon={<CloseIcon />}
          sx={{ px: 4 }}>
          CLOSE
        </Button>
      </Stack>

{/* ================= PRINT STRUCTURE ================= */}

<div style={{ position: "absolute", left: "-9999px", top: 0 }}>
  <div
    ref={reportRef}
    style={{
      width: "794px",
      minHeight: "1123px",
      padding: "40px",
      fontFamily: "serif",
      fontSize: "11px",
      background: "#fff"
    }}
  >

    {/* Company Header */}
    <div style={{ textAlign: "center", fontWeight: "bold", fontSize: "16px" }}>
      M. V. Phadke & Co. Kolhapur
    </div>

    <div style={{ textAlign: "center", marginTop: "4px" }}>
      Net Sale
    </div>

    <div style={{ textAlign: "center", marginTop: "4px", marginBottom: "10px" }}>
      From {startDate} To {endDate}
      {includeSalesReturn
        ? " (Including Sales Return)"
        : " (Sales Only)"}
    </div>

    <hr />

    {/* Table */}
    <table
      width="100%"
      border="1"
      cellPadding="4"
      cellSpacing="0"
      style={{ borderCollapse: "collapse", textAlign: "center" }}
    >
      <thead>
        <tr>
          <th>Sr No</th>
          <th>Book Code</th>
          <th>Name of the Book</th>
          <th>Edition</th>
          <th>Price</th>
          {printAuthorName && <th>Name of the Author(s)</th>}
          <th>Roylt Perc.</th>
          <th>Copies Sold</th>
          <th>Copies Return</th>
          <th>Net Copies</th>
        </tr>
      </thead>

      <tbody>
        {bookList.map((book, index) => {
          const sold = Number(book.CopiesSold || 0);
          const returned = Number(book.CopiesReturn || 0);
          const net = sold - returned;

          return (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{book.BookCode}</td>
              <td style={{ textAlign: "left" }}>{book.BookName}</td>
              <td>{book.Edition || ""}</td>
              <td>{book.Price || ""}</td>
              {printAuthorName && (
                <td style={{ textAlign: "left" }}>
                  {book.AuthorName || ""}
                </td>
              )}
              <td>{book.RoyaltyPercent || "0.00"}</td>
              <td>{sold}</td>
              <td>{includeSalesReturn ? returned : 0}</td>
              <td>{includeSalesReturn ? net : sold}</td>
            </tr>
          );
        })}
      </tbody>
    </table>

  </div>
</div>


      {/* ================= POPUPS ================= */}

      <Dialog open={salesReturnDialog}>
        <DialogTitle>Include Sales Return?</DialogTitle>
        <DialogActions>
          <Button onClick={() => {
            setIncludeSalesReturn(true);
            setSalesReturnDialog(false);
            setAuthorDialog(true);
          }}>Yes</Button>
          <Button onClick={() => {
            setIncludeSalesReturn(false);
            setSalesReturnDialog(false);
            setAuthorDialog(true);
          }}>No</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={authorDialog}>
        <DialogTitle>Print Authors Name?</DialogTitle>
        <DialogActions>
          <Button onClick={() => {
            setPrintAuthorName(true);
            setAuthorDialog(false);
            setRoyaltyDialog(true);
          }}>Yes</Button>
          <Button onClick={() => {
            setPrintAuthorName(false);
            setAuthorDialog(false);
            setRoyaltyDialog(true);
          }}>No</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={royaltyDialog}>
        <DialogTitle>Print Only Royalty Applicable Books?</DialogTitle>
        <DialogActions>
          <Button onClick={() => {
            setOnlyRoyaltyBooks(true);
            setRoyaltyDialog(false);
            proceedPrint();
          }}>Yes</Button>
          <Button onClick={() => {
            setOnlyRoyaltyBooks(false);
            setRoyaltyDialog(false);
            proceedPrint();
          }}>No</Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}
