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
  Checkbox,
  Button,
  Stack,
  Autocomplete
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CloseIcon from "@mui/icons-material/Close";

export default function Stockstmtdetaisl() {

  const reportRef = useRef();
  const [printing, setPrinting] = useState(false);

  /* ================= FINANCIAL YEAR DEFAULT ================= */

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
  const [closingOnly, setClosingOnly] = useState(false);

  const [publicationMode, setPublicationMode] = useState("all");
  const [groupMode, setGroupMode] = useState("all");
  const [standardMode, setStandardMode] = useState("all");

  const [publications, setPublications] = useState([]);
  const [groups, setGroups] = useState([]);
  const [standards, setStandards] = useState([]);

  const [selectedPublication, setSelectedPublication] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedStandard, setSelectedStandard] = useState(null);

  const [bookCode, setBookCode] = useState("");
  const [bookDetails, setBookDetails] = useState(null);

  /* ================= FETCH APIs ================= */

  useEffect(() => {
    axios.get("https://publication.microtechsolutions.net.in/php/Publicationget.php")
      .then(res => setPublications(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/BookGroupget.php")
      .then(res => setGroups(res.data || []));

    axios.get("https://publication.microtechsolutions.net.in/php/Standardget.php")
      .then(res => setStandards(res.data || []));
  }, []);

  /* ================= BOOK SEARCH ================= */

  const handleBookSearch = async () => {
    if (!bookCode) return;

    try {
      const res = await axios.get(
        `https://publication.microtechsolutions.net.in/php/Bookcodeget.php?BookCode=${bookCode}`
      );

      console.log("BOOK RESPONSE:", res.data);

      setBookDetails(res.data?.[0] || null);
    } catch (error) {
      console.error("Book Search Error:", error);
    }
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") handleBookSearch();
  };

  /* ================= PRINT FUNCTION ================= */

  const handlePrint = async () => {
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

  /* ================= UI STYLE ================= */

  const sectionBox = {
    border: "1px solid #dcdcdc",
    borderRadius: 2,
    p: 2,
    mb: 3,
    background: "#ffffff"
  };

  /* ================= UI ================= */

  return (
    <Box sx={{ p: 3, bgcolor: "#f4f6f9", minHeight: "100vh" }}>

      <Typography variant="h6" mb={3} fontWeight={600}>
        Stock Statement
      </Typography>

      {/* PERIOD */}
      <Paper sx={sectionBox}>
        <Typography mb={2} fontWeight={600}>Period</Typography>
        <Stack direction="row" spacing={3} alignItems="center">
          <TextField
            type="date"
            size="small"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <TextField
            type="date"
            size="small"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <FormControlLabel
            control={<Checkbox
              checked={closingOnly}
              onChange={(e) => setClosingOnly(e.target.checked)}
            />}
            label="Print Only Closing Stock"
          />
        </Stack>
      </Paper>

      {/* PUBLICATION */}
      <Paper sx={sectionBox}>
        <Typography mb={2} fontWeight={600}>Publication</Typography>
        <Stack direction="row" spacing={3} alignItems="center">
          <RadioGroup row value={publicationMode}
            onChange={(e) => setPublicationMode(e.target.value)}
          >
            <FormControlLabel value="all" control={<Radio />} label="All Publication" />
            <FormControlLabel value="selected" control={<Radio />} label="Selecting Publication" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={publications}
              getOptionLabel={(option) => option.PublicationName || ""}
              value={selectedPublication}
              onChange={(e, newValue) => setSelectedPublication(newValue)}
              renderInput={(params) => (
                <TextField {...params} size="small" placeholder="Select Publication" />
              )}
            />
          </Box>
        </Stack>
      </Paper>

      {/* BOOK GROUP */}
      <Paper sx={sectionBox}>
        <Typography mb={2} fontWeight={600}>Book Group</Typography>
        <Stack direction="row" spacing={3} alignItems="center">
          <RadioGroup row value={groupMode}
            onChange={(e) => setGroupMode(e.target.value)}
          >
            <FormControlLabel value="all" control={<Radio />} label="All Group" />
            <FormControlLabel value="selected" control={<Radio />} label="Selecting Group" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={groups}
              getOptionLabel={(option) => option.BookGroupName || ""}
              value={selectedGroup}
              onChange={(e, newValue) => setSelectedGroup(newValue)}
              renderInput={(params) => (
                <TextField {...params} size="small" placeholder="Select Book Group" />
              )}
            />
          </Box>
        </Stack>
      </Paper>

      {/* BOOK STANDARD */}
      <Paper sx={sectionBox}>
        <Typography mb={2} fontWeight={600}>Book Standard</Typography>
        <Stack direction="row" spacing={3} alignItems="center">
          <RadioGroup row value={standardMode}
            onChange={(e) => setStandardMode(e.target.value)}
          >
            <FormControlLabel value="all" control={<Radio />} label="All Standard" />
            <FormControlLabel value="selected" control={<Radio />} label="Selecting Standard" />
          </RadioGroup>

          <Box sx={{ flex: 1 }}>
            <Autocomplete
              fullWidth
              options={standards}
              getOptionLabel={(option) => option.StandardName || ""}
              value={selectedStandard}
              onChange={(e, newValue) => setSelectedStandard(newValue)}
              renderInput={(params) => (
                <TextField {...params} size="small" placeholder="Select Standard" />
              )}
            />
          </Box>
        </Stack>
      </Paper>


     {/* BOOK SECTION */}
<Paper sx={sectionBox}>
  <Typography mb={2} fontWeight={600}>Book Section</Typography>

  <TextField
    fullWidth
    size="small"
    placeholder="Enter Book Code"
    value={bookCode}
    onChange={(e) => setBookCode(e.target.value)}
    onKeyDown={handleEnter}
  />

  {/* 🔥 THIS WAS MISSING */}
  {bookDetails && (
    <Box mt={2} p={2} sx={{ border: "1px solid #ccc", borderRadius: 1 }}>
      <Typography><strong>Book Name:</strong> {bookDetails.BookName}</Typography>
      <Typography><strong>Publication:</strong> {bookDetails.PublicationName}</Typography>
      <Typography><strong>Standard:</strong> {bookDetails.StandardName}</Typography>
      <Typography><strong>Group:</strong> {bookDetails.BookGroupName}</Typography>
    </Box>
  )}
</Paper>


      {/* BUTTONS */}
      <Stack direction="row" spacing={4} justifyContent="center" mt={4}>
        <Button variant="contained" startIcon={<PrintIcon />}
          sx={{ px: 5 }} onClick={handlePrint}>
          PRINT
        </Button>
        <Button variant="contained" color="error"
          startIcon={<CloseIcon />} sx={{ px: 5 }}>
          CLOSE
        </Button>
      </Stack>

      {/* ================= PRINT STRUCTURE ================= */}

      <div style={{ position: "absolute", left: "-9999px" }}>
        <div ref={reportRef}
          style={{
            width: "794px",
            minHeight: "1123px",
            padding: "40px",
            fontFamily: "serif",
            fontSize: "12px",
            background: "#fff"
          }}>

          <div style={{ textAlign: "center", fontWeight: "bold", fontSize: "16px" }}>
            PHADKE BOOK HOUSE
          </div>

          <div style={{ textAlign: "center", marginTop: "5px" }}>
            Stock Statement
          </div>

          <div style={{ textAlign: "center", marginTop: "5px" }}>
            From {startDate} To {endDate}
          </div>

          <hr />

          <table width="100%" border="1" cellSpacing="0" cellPadding="4">
            <thead>
              <tr>
                <th>Sr No</th>
                <th>Particulars</th>
                <th>Op Stock</th>
                <th>Inward</th>
                <th>Purchase</th>
                <th>Total</th>
                <th>Sales</th>
                <th>Less Sales</th>
                <th>Raddi</th>
                <th>Grand Total</th>
                <th>Closing Stock</th>
              </tr>
            </thead>
            <tbody>
              {bookDetails && (
                <tr>
                  <td>1</td>
                  <td>{bookDetails.BookName}</td>
                  <td>{bookDetails.OpStock || 0}</td>
                  <td>{bookDetails.Inward || 0}</td>
                  <td>{bookDetails.Purchase || 0}</td>
                  <td>{bookDetails.Total || 0}</td>
                  <td>{bookDetails.Sales || 0}</td>
                  <td>{bookDetails.LessSales || 0}</td>
                  <td>{bookDetails.Raddi || 0}</td>
                  <td>{bookDetails.GrandTotal || 0}</td>
                  <td>{bookDetails.ClosingStock || 0}</td>
                </tr>
              )}
            </tbody>
          </table>

        </div>
      </div>

    </Box>
  );
}
